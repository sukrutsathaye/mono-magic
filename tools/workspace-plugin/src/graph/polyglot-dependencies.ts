import {
  DependencyType,
  joinPathFragments,
  type CreateDependencies,
  type ProjectConfiguration,
  type RawProjectGraphDependency,
} from '@nx/devkit';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Callback reading a workspace-relative file as UTF-8 text (or `null` if absent).
 */
export type WorkspaceFileReader = (relPath: string) => string | null;

function extractTomlSection(content: string, header: string): string {
  const escaped = header.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(
    `^\\[${escaped}\\]\\s*$([\\s\\S]*?)(?=^\\[|\\Z)`,
    'm'
  ).exec(content);
  if (!match) {
    const idx = content.indexOf(`[${header}]`);
    if (idx === -1) return '';
    const rest = content.slice(idx + header.length + 2);
    const nextSection = rest.search(/^\[/m);
    return nextSection === -1 ? rest : rest.slice(0, nextSection);
  }
  return match[1];
}

function parsePyprojectName(content: string): string | null {
  const section = extractTomlSection(content, 'project');
  const match = /^\s*name\s*=\s*["']([^"']+)["']/m.exec(section);
  return match ? match[1] : null;
}

function parseCargoName(content: string): string | null {
  const section = extractTomlSection(content, 'package');
  const match = /^\s*name\s*=\s*["']([^"']+)["']/m.exec(section);
  return match ? match[1] : null;
}

function parseGoModulePath(content: string): string | null {
  const match = /^\s*module\s+(\S+)/m.exec(content);
  return match ? match[1] : null;
}

/**
 * Pure helper that infers static Nx project-graph dependencies across Python (`pyproject.toml`),
 * Go (`go.mod`), and Rust (`Cargo.toml`) workspace manifests.
 *
 * @param projects - Map of Nx project configurations keyed by project name.
 * @param readFile - Reader returning UTF-8 text for a workspace-relative path.
 * @returns Deduplicated static `RawProjectGraphDependency` edges.
 */
export function inferPolyglotDependencies(
  projects: Readonly<Record<string, ProjectConfiguration>>,
  readFile: WorkspaceFileReader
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

    const pyContent = readFile(joinPathFragments(proj.root, 'pyproject.toml'));
    if (pyContent) {
      const pkgName = parsePyprojectName(pyContent);
      if (pkgName) pyByPkg.set(pkgName, proj.name);
    }

    const goContent = readFile(joinPathFragments(proj.root, 'go.mod'));
    if (goContent) {
      const modPath = parseGoModulePath(goContent);
      if (modPath) goByMod.set(modPath, proj.name);
    }

    const rsContent = readFile(joinPathFragments(proj.root, 'Cargo.toml'));
    if (rsContent) {
      const crateName = parseCargoName(rsContent);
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

    // 1. Python dependencies via [tool.uv.sources] or [project].dependencies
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

    // 2. Go dependencies via go.mod require directives
    const goRel = joinPathFragments(proj.root, 'go.mod');
    const goContent = readFile(goRel);
    if (goContent) {
      for (const [modPath, targetProj] of goByMod.entries()) {
        if (goContent.includes(modPath)) {
          pushEdge(proj.name, targetProj, goRel);
        }
      }
    }

    // 3. Rust dependencies via Cargo.toml [dependencies] / [dev-dependencies]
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

  return results;
}

/**
 * Nx project-graph `createDependencies` hook inferring cross-project dependencies
 * across Python (`uv`), Go (`go.work`), and Rust (`Cargo`) manifests.
 */
export const createDependencies: CreateDependencies = (_options, context) => {
  return inferPolyglotDependencies(context.projects, (relPath) => {
    const absPath = join(context.workspaceRoot, relPath);
    return existsSync(absPath) ? readFileSync(absPath, 'utf8') : null;
  });
};
