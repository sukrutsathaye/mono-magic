import {
  DependencyType,
  joinPathFragments,
  type CreateDependenciesContext,
  type ProjectConfiguration,
  type RawProjectGraphDependency,
} from '@nx/devkit';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Callback reading a workspace-relative file as UTF-8 text (or `null` if absent).
 */
export type WorkspaceFileReader = (relPath: string) => string | null;

/**
 * Language filter for scoped `createDependencies` hooks (`@mm/py`, `@mm/go`, `@mm/rs`).
 */
export type PolyglotGraphLanguage = 'py' | 'go' | 'rust';

function extractTomlSection(content: string, header: string): string {
  const idx = content.indexOf(`[${header}]`);
  if (idx === -1) return '';
  const rest = content.slice(idx + header.length + 2);
  const nextSection = rest.search(/^\[/m);
  return nextSection === -1 ? rest : rest.slice(0, nextSection);
}

function parsePyprojectName(content: string): string | null {
  const section = extractTomlSection(content, 'project');
  const match = /^[ \t]*name[ \t]*=[ \t]*["']([^"']+)["']/m.exec(section);
  return match ? match[1] : null;
}

function parseCargoName(content: string): string | null {
  const section = extractTomlSection(content, 'package');
  const match = /^[ \t]*name[ \t]*=[ \t]*["']([^"']+)["']/m.exec(section);
  return match ? match[1] : null;
}

function parseGoModulePath(content: string): string | null {
  const match = /^[ \t]*module[ \t]+(\S+)/m.exec(content);
  return match ? match[1] : null;
}

/**
 * Pure helper that infers static Nx project-graph dependencies across Python (`pyproject.toml`),
 * Go (`go.mod`), and Rust (`Cargo.toml`) workspace manifests.
 *
 * @param projects - Map of Nx project configurations keyed by project name.
 * @param readFile - Reader returning UTF-8 text for a workspace-relative path.
 * @param lang - Optional language filter (`'py'`, `'go'`, or `'rust'`).
 * @returns Deduplicated static `RawProjectGraphDependency` edges.
 */
export function inferPolyglotDependencies(
  projects: Readonly<Record<string, ProjectConfiguration>>,
  readFile: WorkspaceFileReader,
  lang?: PolyglotGraphLanguage
): RawProjectGraphDependency[] {
  const pyByPkg = new Map<string, string>();
  const goByMod = new Map<string, string>();
  const rsByCrate = new Map<string, string>();

  const entries = Object.entries(projects).map(([key, cfg]) => ({
    name: cfg.name ?? key,
    root: cfg.root,
  }));

  for (const proj of entries) {
    if (!proj.root || proj.root === '.') continue;

    if (!lang || lang === 'py') {
      const pyContent = readFile(joinPathFragments(proj.root, 'pyproject.toml'));
      const pkgName = pyContent ? parsePyprojectName(pyContent) : null;
      if (pkgName) pyByPkg.set(pkgName, proj.name);
    }

    if (!lang || lang === 'go') {
      const goContent = readFile(joinPathFragments(proj.root, 'go.mod'));
      const modPath = goContent ? parseGoModulePath(goContent) : null;
      if (modPath) goByMod.set(modPath, proj.name);
    }

    if (!lang || lang === 'rust') {
      const rsContent = readFile(joinPathFragments(proj.root, 'Cargo.toml'));
      const crateName = rsContent ? parseCargoName(rsContent) : null;
      if (crateName) rsByCrate.set(crateName, proj.name);
    }
  }

  const results: RawProjectGraphDependency[] = [];
  const seen = new Set<string>();

  const pushEdge = (source: string, target: string, sourceFile: string) => {
    if (source === target) return;
    const edgeKey = `${source}->${target}`;
    if (seen.has(edgeKey)) return;
    seen.add(edgeKey);
    results.push({
      source,
      target,
      type: DependencyType.static,
      sourceFile,
    });
  };

  for (const proj of entries) {
    if (!proj.root || proj.root === '.') continue;

    if (!lang || lang === 'py') {
      const pyRel = joinPathFragments(proj.root, 'pyproject.toml');
      const pyContent = readFile(pyRel);
      if (pyContent) {
        for (const [pkgName, targetProj] of pyByPkg.entries()) {
          const depRegex = new RegExp(
            `(?:["']${pkgName}(?:[<>=!~\\s"']|$)|^\\s*${pkgName}\\s*=)`,
            'm'
          );
          if (depRegex.test(pyContent)) {
            pushEdge(proj.name, targetProj, pyRel);
          }
        }
      }
    }

    if (!lang || lang === 'go') {
      const goRel = joinPathFragments(proj.root, 'go.mod');
      const goContent = readFile(goRel);
      if (goContent) {
        for (const [modPath, targetProj] of goByMod.entries()) {
          if (goContent.includes(modPath)) {
            pushEdge(proj.name, targetProj, goRel);
          }
        }
      }
    }

    if (!lang || lang === 'rust') {
      const rsRel = joinPathFragments(proj.root, 'Cargo.toml');
      const rsContent = readFile(rsRel);
      if (rsContent) {
        const depBlocks = [
          extractTomlSection(rsContent, 'dependencies'),
          extractTomlSection(rsContent, 'dev-dependencies'),
        ].join('\n');
        for (const [crateName, targetProj] of rsByCrate.entries()) {
          const crateRegex = new RegExp(`^\\s*${crateName}\\s*=`, 'm');
          if (crateRegex.test(depBlocks)) {
            pushEdge(proj.name, targetProj, rsRel);
          }
        }
      }
    }
  }

  return results;
}

/**
 * Reads disk manifests from a `CreateDependenciesContext` for a given language.
 */
export function collectLanguageDependenciesFromDisk(
  context: CreateDependenciesContext,
  lang: PolyglotGraphLanguage
): RawProjectGraphDependency[] {
  return inferPolyglotDependencies(
    context.projects,
    (relPath) => {
      const absPath = join(context.workspaceRoot, relPath);
      return existsSync(absPath) ? readFileSync(absPath, 'utf8') : null;
    },
    lang
  );
}
