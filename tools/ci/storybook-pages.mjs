#!/usr/bin/env node
/**
 * Modular helper for discovering, building, and assembling all workspace
 * showcases (Storybooks, Flutter Widgetbooks and deployable web apps that
 * define a `build-pages` target) plus Unit and Storybook
 * coverage reports and coverage percentage badges into a single static
 * GitHub Pages bundle (`dist/storybook-pages`).
 *
 * Subcommands:
 *   discover [--names | --matrix]   Print discovered projects as JSON
 *   build <project> [--out <dir>]   Build one project into dist/storybook-pages/<project>
 *   assemble [--out <dir>]          Generate portal index.html and .nojekyll
 */
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { collectProjectCoverage } from './coverage-parsers.mjs';

const WORKSPACE_ROOT = process.cwd();
const DEFAULT_OUT_DIR = resolve(WORKSPACE_ROOT, 'dist/storybook-pages');
const MAIN_CONFIG_RE = /^main\.(ts|tsx|js|jsx|mjs|mts|cjs|cts)$/;
const IGNORED_DIRS = new Set([
  '.git',
  '.nx',
  '.angular',
  '.dart_tool',
  '.widget_preview',
  'node_modules',
  'dist',
  'build',
  'out-tsc',
  'coverage',
  'test-output',
  'storybook-static',
]);

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) {
    return null;
  }
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function readExcludedPaths() {
  const workspaceFile = join(WORKSPACE_ROOT, 'pnpm-workspace.yaml');
  if (!existsSync(workspaceFile)) {
    return new Set();
  }
  const content = readFileSync(workspaceFile, 'utf8');
  const excluded = new Set();
  for (const line of content.split('\n')) {
    const match = line.match(/^[ \t]*-[ \t]*["']?!([^"'\s]+)["']?[ \t]*$/);
    if (match) {
      excluded.add(match[1].replace(/(?<!\/)\/+$/, ''));
    }
  }
  return excluded;
}

function resolveProjectIdentity(absDir, relDir) {
  const projectJson = readJsonIfExists(join(absDir, 'project.json'));
  const packageJson = readJsonIfExists(join(absDir, 'package.json'));
  const name =
    projectJson?.name ??
    packageJson?.nx?.name ??
    packageJson?.name?.replace(/^@[^/]+\//, '') ??
    posix.basename(relDir);
  const packageName = packageJson?.name ?? `@mono-magic/${name}`;
  const tags = projectJson?.tags ?? packageJson?.nx?.tags ?? [];
  return { projectJson, packageJson, name, packageName, tags };
}

/**
 * True when `absDir` is an app deployable to Pages: its project.json has a
 * `build-pages` target and it ships `scripts/build-pages.mjs`, which must
 * support `--check` (exit 0 only when its required configuration is set).
 */
function isPagesWebApp(absDir) {
  const projectJson = readJsonIfExists(join(absDir, 'project.json'));
  return Boolean(
    projectJson?.targets?.['build-pages'] &&
      existsSync(join(absDir, 'scripts/build-pages.mjs')),
  );
}

/**
 * True when a web app's deploy configuration (e.g. repository variables with
 * hosted API URLs) is present, so its Pages build can succeed. Storybook and
 * Widgetbook projects are always ready.
 */
function isShowcaseReady(project, env = process.env) {
  if (project.type !== 'webapp') {
    return true;
  }
  try {
    execFileSync(
      'node',
      [join(WORKSPACE_ROOT, project.root, 'scripts/build-pages.mjs'), '--check'],
      { cwd: WORKSPACE_ROOT, env, stdio: 'ignore' },
    );
    return true;
  } catch {
    return false;
  }
}

/** Showcases that can be built now (web apps without deploy config are left out). */
function findBuildableShowcases() {
  return findShowcaseProjects().filter((project) => isShowcaseReady(project));
}

function findShowcaseProjects() {
  const excluded = readExcludedPaths();
  const projects = [];

  function walk(absDir, relDir) {
    const entries = readdirSync(absDir, { withFileTypes: true });
    const storybookDir = entries.find(
      (entry) => entry.isDirectory() && entry.name === '.storybook',
    );
    const hasWidgetbook =
      relDir &&
      existsSync(join(absDir, 'pubspec.yaml')) &&
      existsSync(join(absDir, 'lib/widgetbook.dart'));

    const isNodeExcluded = Boolean(relDir && excluded.has(relDir));

    if (storybookDir && relDir && !isNodeExcluded) {
      const sbFiles = readdirSync(join(absDir, '.storybook'));
      if (sbFiles.some((name) => MAIN_CONFIG_RE.test(name))) {
        const { projectJson, name, packageName, tags } = resolveProjectIdentity(
          absDir,
          relDir,
        );
        const buildTarget = projectJson?.targets?.['build-storybook'];
        const configuredOutputDir = buildTarget?.options?.outputDir;
        const outputDir =
          configuredOutputDir ?? posix.join(relDir, 'storybook-static');
        const hasCiConfig = Boolean(buildTarget?.configurations?.ci);
        const hasCompodoc = existsSync(
          join(absDir, '.storybook/tsconfig.doc.json'),
        );

        projects.push({
          name,
          type: 'storybook',
          packageName,
          root: relDir,
          tags,
          outputDir,
          hasCiConfig,
          hasCompodoc,
          hasShowcase: Boolean(projectJson?.targets?.['build-showcase']),
        });
      }
    } else if (relDir && !isNodeExcluded && isPagesWebApp(absDir)) {
      const { name, packageName, tags } = resolveProjectIdentity(absDir, relDir);
      projects.push({
        name,
        type: 'webapp',
        packageName,
        root: relDir,
        tags,
        outputDir: posix.join('dist', relDir, 'browser'),
        hasCiConfig: false,
        hasCompodoc: false,
        hasShowcase: false,
      });
    } else if (hasWidgetbook) {
      const { projectJson, name, packageName, tags } = resolveProjectIdentity(
        absDir,
        relDir,
      );
      const buildTarget = projectJson?.targets?.['build-widgetbook'];
      if (buildTarget) {
        projects.push({
          name,
          type: 'widgetbook',
          packageName,
          root: relDir,
          tags,
          outputDir: posix.join(relDir, 'build/web'),
          hasCiConfig: Boolean(buildTarget?.configurations?.ci),
          hasCompodoc: false,
          hasShowcase: Boolean(projectJson?.targets?.['build-showcase']),
        });
      }
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      if (entry.name === '.storybook' || entry.name.startsWith('.')) {
        continue;
      }
      const nextRel = relDir ? posix.join(relDir, entry.name) : entry.name;
      walk(join(absDir, entry.name), nextRel);
    }
  }

  for (const top of ['apps', 'libs']) {
    const absTop = join(WORKSPACE_ROOT, top);
    if (existsSync(absTop)) {
      walk(absTop, top);
    }
  }

  return projects.sort((a, b) => a.name.localeCompare(b.name));
}

function runCommand(cmd, args) {
  execFileSync(cmd, args, {
    cwd: WORKSPACE_ROOT,
    stdio: 'inherit',
  });
}

function normalizeWidgetbookBaseHref(projectName) {
  const rawBasePath = (process.env['PAGES_BASE_PATH'] ?? '').trim();
  const cleanPrefix = rawBasePath.replace(/^\/+|(?<!\/)\/+$/g, '');
  return cleanPrefix ? `/${cleanPrefix}/${projectName}/` : `/${projectName}/`;
}

/**
 * Parse LCOV text into line/function/branch summary percentages and per-file entries.
 */
function parseLcovContent(lcovText) {
  let linesFound = 0;
  let linesHit = 0;
  let funcsFound = 0;
  let funcsHit = 0;
  let branchesFound = 0;
  let branchesHit = 0;
  const files = [];
  let currentFile = null;

  for (const rawLine of lcovText.split('\n')) {
    const line = rawLine.trim();
    if (line.startsWith('SF:')) {
      currentFile = {
        file: line.slice(3),
        lf: 0,
        lh: 0,
        fnf: 0,
        fnh: 0,
        brf: 0,
        brh: 0,
      };
    } else if (line.startsWith('LF:')) {
      const val = Number(line.slice(3)) || 0;
      linesFound += val;
      if (currentFile) currentFile.lf = val;
    } else if (line.startsWith('LH:')) {
      const val = Number(line.slice(3)) || 0;
      linesHit += val;
      if (currentFile) currentFile.lh = val;
    } else if (line.startsWith('FNF:')) {
      const val = Number(line.slice(4)) || 0;
      funcsFound += val;
      if (currentFile) currentFile.fnf = val;
    } else if (line.startsWith('FNH:')) {
      const val = Number(line.slice(4)) || 0;
      funcsHit += val;
      if (currentFile) currentFile.fnh = val;
    } else if (line.startsWith('BRF:')) {
      const val = Number(line.slice(4)) || 0;
      branchesFound += val;
      if (currentFile) currentFile.brf = val;
    } else if (line.startsWith('BRH:')) {
      const val = Number(line.slice(4)) || 0;
      branchesHit += val;
      if (currentFile) currentFile.brh = val;
    } else if (line === 'end_of_record' && currentFile) {
      files.push(currentFile);
      currentFile = null;
    }
  }

  const pct = (hit, found) =>
    found > 0 ? Number(((hit / found) * 100).toFixed(1)) : 100;

  return {
    lines: { total: linesFound, covered: linesHit, pct: pct(linesHit, linesFound) },
    functions: {
      total: funcsFound,
      covered: funcsHit,
      pct: pct(funcsHit, funcsFound),
    },
    branches: {
      total: branchesFound,
      covered: branchesHit,
      pct: pct(branchesHit, branchesFound),
    },
    statements: {
      total: linesFound,
      covered: linesHit,
      pct: pct(linesHit, linesFound),
    },
    files,
  };
}

/**
 * Read unit or storybook coverage summary for a project and stage its HTML report
 * into `<destDir>/coverage/<kind>/` when present.
 */
function stageProjectCoverage(project, destDir) {
  const projectAbsDir = resolve(WORKSPACE_ROOT, project.root);
  const coverageMeta = {
    unit: null,
    storybook: null,
  };

  // 1. Vitest unit coverage (`test-output/vitest/coverage`)
  const vitestCovDir = join(projectAbsDir, 'test-output/vitest/coverage');
  const vitestSummary = readJsonIfExists(
    join(vitestCovDir, 'coverage-summary.json'),
  );
  if (vitestSummary?.total) {
    const unitDest = join(destDir, 'coverage/unit');
    mkdirSync(unitDest, { recursive: true });
    cpSync(vitestCovDir, unitDest, { recursive: true });
    const hasHtml = existsSync(join(unitDest, 'index.html'));
    coverageMeta.unit = {
      linesPct: Number((vitestSummary.total.lines?.pct ?? 0).toFixed(1)),
      statementsPct: Number(
        (vitestSummary.total.statements?.pct ?? 0).toFixed(1),
      ),
      functionsPct: Number(
        (vitestSummary.total.functions?.pct ?? 0).toFixed(1),
      ),
      branchesPct: Number((vitestSummary.total.branches?.pct ?? 0).toFixed(1)),
      reportPath: hasHtml ? `./${project.name}/coverage/unit/` : null,
    };
  }

  // 2. Flutter LCOV unit coverage (`coverage/lcov.info`)
  const flutterLcovPath = join(projectAbsDir, 'coverage/lcov.info');
  if (!coverageMeta.unit && existsSync(flutterLcovPath)) {
    const parsed = parseLcovContent(readFileSync(flutterLcovPath, 'utf8'));
    const unitDest = join(destDir, 'coverage/unit');
    mkdirSync(unitDest, { recursive: true });
    cpSync(flutterLcovPath, join(unitDest, 'lcov.info'));
    const existingHtml = join(projectAbsDir, 'coverage/html/index.html');
    const hasNativeHtml = existsSync(existingHtml);
    if (hasNativeHtml) {
      cpSync(join(projectAbsDir, 'coverage/html'), unitDest, {
        recursive: true,
      });
    }
    coverageMeta.unit = {
      linesPct: parsed.lines.pct,
      statementsPct: parsed.statements.pct,
      functionsPct: parsed.functions.pct,
      branchesPct: parsed.branches.pct,
      reportPath: hasNativeHtml ? `./${project.name}/coverage/unit/` : null,
    };
  }

  // 3. Storybook browser coverage (`test-output/storybook/coverage`)
  const sbCovDir = join(projectAbsDir, 'test-output/storybook/coverage');
  const sbSummary = readJsonIfExists(join(sbCovDir, 'coverage-summary.json'));
  if (sbSummary?.total) {
    const sbDest = join(destDir, 'coverage/storybook');
    mkdirSync(sbDest, { recursive: true });
    cpSync(sbCovDir, sbDest, { recursive: true });
    const hasHtml = existsSync(join(sbDest, 'index.html'));
    coverageMeta.storybook = {
      linesPct: Number((sbSummary.total.lines?.pct ?? 0).toFixed(1)),
      statementsPct: Number((sbSummary.total.statements?.pct ?? 0).toFixed(1)),
      functionsPct: Number((sbSummary.total.functions?.pct ?? 0).toFixed(1)),
      branchesPct: Number((sbSummary.total.branches?.pct ?? 0).toFixed(1)),
      reportPath: hasHtml ? `./${project.name}/coverage/storybook/` : null,
    };
  }

  return coverageMeta;
}

function buildProject(projectName, outDir, options = {}) {
  const project = findShowcaseProjects().find((p) => p.name === projectName);
  if (!project) {
    console.error(`Unknown showcase project: "${projectName}"`);
    process.exit(1);
  }

  if (options.withCoverage && project.type !== 'webapp') {
    if (project.type === 'widgetbook') {
      runCommand('pnpm', ['exec', 'nx', 'run', `${project.name}:test-coverage`]);
    } else {
      // Bypass Nx cache so Vitest always writes test-output/vitest/coverage/
      // (test targets without outputs can otherwise hit remote cache with no coverage files).
      runCommand('pnpm', [
        'exec',
        'nx',
        'run',
        `${project.name}:test`,
        '--skip-nx-cache',
        '--',
        '--coverage',
      ]);
      if (options.withStorybookCoverage) {
        // Pass -u so vitest-plugin-vis does not fail on missing OS-specific baselines
        // (e.g., __vis__/linux on GitHub Actions) when collecting Pages coverage reports.
        runCommand('pnpm', [
          'exec',
          'nx',
          'run',
          `${project.name}:test-storybook-coverage`,
          '--',
          '-u',
        ]);
      }
    }
  }

  if (project.type === 'webapp') {
    // The app's own script injects the hosted config and Pages base href.
    runCommand('pnpm', ['exec', 'nx', 'run', `${project.name}:build-pages`]);
  } else if (project.type === 'widgetbook') {
    const nxTarget = project.hasCiConfig
      ? `${project.name}:build-widgetbook:ci`
      : `${project.name}:build-widgetbook`;
    const baseHref = normalizeWidgetbookBaseHref(project.name);
    runCommand('pnpm', [
      'exec',
      'nx',
      'run',
      nxTarget,
      `--args=--base-href=${baseHref}`,
    ]);
  } else {
    if (project.hasCompodoc) {
      runCommand('pnpm', [
        'exec',
        'compodoc',
        '-p',
        `${project.root}/.storybook/tsconfig.doc.json`,
        '-e',
        'json',
        '-d',
        `${project.root}/.storybook`,
        '--silent',
      ]);
    }

    const nxTarget = project.hasCiConfig
      ? `${project.name}:build-storybook:ci`
      : `${project.name}:build-storybook`;
    runCommand('pnpm', ['exec', 'nx', 'run', nxTarget]);
  }

  const builtAbsDir = resolve(WORKSPACE_ROOT, project.outputDir);
  if (!existsSync(join(builtAbsDir, 'index.html'))) {
    console.error(
      `Expected built showcase index.html at "${builtAbsDir}", but it was not found.`,
    );
    process.exit(1);
  }

  const destDir = join(outDir, project.name);
  rmSync(destDir, { recursive: true, force: true });
  mkdirSync(destDir, { recursive: true });
  cpSync(builtAbsDir, destDir, { recursive: true });

  if (project.hasShowcase) {
    stageDesignShowcase(project, destDir);
  }

  const coverage =
    project.type === 'webapp'
      ? { unit: null, storybook: null }
      : stageProjectCoverage(project, destDir);

  writeFileSync(
    join(destDir, 'showcase-metadata.json'),
    JSON.stringify(
      {
        name: project.name,
        type: project.type,
        packageName: project.packageName,
        root: project.root,
        tags: project.tags,
        hasShowcase: Boolean(project.hasShowcase),
        coverage,
      },
      null,
      2,
    ),
  );
  console.log(`Staged ${project.name} (${project.type}) -> ${destDir}`);
}

/**
 * Builds a UI library's standalone design-system showcase (`build-showcase`, which
 * emits to `dist/showcase/<name>`) and stages it under `<destDir>/showcase/`.
 * Vite showcases use relative asset paths; Flutter needs an absolute base href.
 *
 * @param {{ name: string, type: string }} project - Discovered showcase project.
 * @param {string} destDir - The project's staged Pages directory.
 */
function stageDesignShowcase(project, destDir) {
  const args =
    project.type === 'widgetbook'
      ? [`--args=--base-href=${normalizeWidgetbookBaseHref(project.name)}showcase/`]
      : [];
  runCommand('pnpm', ['exec', 'nx', 'run', `${project.name}:build-showcase`, ...args]);
  const builtShowcase = join(WORKSPACE_ROOT, 'dist/showcase', project.name);
  if (!existsSync(join(builtShowcase, 'index.html'))) {
    console.error(`Expected built design showcase at "${builtShowcase}/index.html".`);
    process.exit(1);
  }
  const showcaseDest = join(destDir, 'showcase');
  rmSync(showcaseDest, { recursive: true, force: true });
  cpSync(builtShowcase, showcaseDest, { recursive: true });
}

function summarizeSite(projectDir, type, tags = []) {
  if (type === 'webapp') {
    const framework = tags.find((t) => t.startsWith('framework:'))?.split(':')[1];
    return framework ? `Live web app · ${framework}` : 'Live web app';
  }
  if (type === 'widgetbook' || existsSync(join(projectDir, 'flutter_bootstrap.js'))) {
    return 'Widgetbook · Flutter Web';
  }
  const indexJson = readJsonIfExists(join(projectDir, 'index.json'));
  const entries = indexJson?.entries ? Object.values(indexJson.entries) : [];
  const stories = entries.filter((e) => e.type === 'story').length;
  const docs = entries.filter((e) => e.type === 'docs').length;
  if (stories > 0) {
    return `Storybook · ${stories} stories${docs > 0 ? ` · ${docs} docs` : ''}`;
  }
  return 'Storybook';
}

const NON_SHOWCASE_LIBRARIES = [
  {
    name: 'atomic-design-interfaces',
    packageName: '@mono-magic/atomic-design-interfaces',
    root: 'libs/ui/atomic-design-interfaces',
    domain: 'ui',
    tags: ['scope:ui', 'type:interfaces', 'lang:ts'],
  },
  {
    name: 'proto-contracts',
    packageName: 'proto-contracts (buf)',
    root: 'libs/data-access/proto-contracts',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:interfaces', 'lang:proto'],
  },
  {
    name: 'data-access-ts-interfaces',
    packageName: '@mono-magic/data-access-ts-interfaces',
    root: 'libs/data-access/ts-interfaces',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:interfaces', 'lang:ts'],
  },
  {
    name: 'py-data-access-interfaces',
    packageName: 'py-data-access-interfaces',
    root: 'libs/data-access/py-interfaces',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:interfaces', 'lang:py'],
  },
  {
    name: 'data-access-ts-firebase',
    packageName: '@mono-magic/data-access-ts-firebase',
    root: 'libs/data-access/ts-firebase',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:data-access', 'lang:ts'],
  },
  {
    name: 'data-access-ts-supabase',
    packageName: '@mono-magic/data-access-ts-supabase',
    root: 'libs/data-access/ts-supabase',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:data-access', 'lang:ts'],
  },
  {
    name: 'data-access-ts-reflective-api',
    packageName: '@mono-magic/data-access-ts-reflective-api',
    root: 'libs/data-access/ts-reflective-api',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:data-access', 'lang:ts'],
  },
  {
    name: 'py-data-access-supabase',
    packageName: 'py-data-access-supabase',
    root: 'libs/data-access/py-supabase',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:data-access', 'lang:py'],
  },
  {
    name: 'py-reflective-nlp',
    packageName: 'py-reflective-nlp',
    root: 'libs/data-access/py-reflective-nlp',
    domain: 'data-access',
    tags: ['scope:data-access', 'type:data-access', 'lang:py'],
  },
  {
    name: 'utils-ts-core',
    packageName: '@mono-magic/utils-ts-core',
    root: 'libs/utils/ts-core',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:ts'],
  },
  {
    name: 'utils-ts-formatters',
    packageName: '@mono-magic/utils-ts-formatters',
    root: 'libs/utils/ts-formatters',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:ts'],
  },
  {
    name: 'py-utils-common',
    packageName: 'py-utils-common',
    root: 'libs/utils/py-common',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:py'],
  },
  {
    name: 'py-utils-nlp',
    packageName: 'py-utils-nlp',
    root: 'libs/utils/py-nlp',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:py'],
  },
  {
    name: 'rs-utils-pose-math',
    packageName: 'rs-pose-math',
    root: 'libs/utils/rs-pose-math',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:rust'],
  },
  {
    name: 'rs-utils-design-tokens',
    packageName: 'rs-design-tokens',
    root: 'libs/utils/rs-design-tokens',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:rust'],
  },
  {
    name: 'go-utils-core',
    packageName: 'monomagic/go-core',
    root: 'libs/utils/go-core',
    domain: 'utils',
    tags: ['scope:utils', 'type:util', 'lang:go'],
  },
];

function resolveLibraryLang(lib) {
  const langTag = (lib.tags ?? []).find((t) => t.startsWith('lang:'));
  return langTag ? langTag.slice('lang:'.length) : 'ts';
}

function resolveLibraryRunner(lang) {
  switch (lang) {
    case 'py':
      return 'pytest-cov';
    case 'rust':
      return 'cargo-llvm-cov';
    case 'go':
      return 'go test -cover';
    case 'proto':
      return 'buf lint';
    default:
      return 'Vitest V8';
  }
}

function buildNonShowcaseCoverage(outDir, onlyLibs = null) {
  const storedMetrics =
    readJsonIfExists(join(WORKSPACE_ROOT, 'tools/ci/coverage-metrics.json')) ??
    {};
  const covRootDir = join(outDir, 'coverage');
  mkdirSync(covRootDir, { recursive: true });

  for (const lib of NON_SHOWCASE_LIBRARIES) {
    const destDir = join(covRootDir, lib.name);
    if (
      onlyLibs &&
      !onlyLibs.has(lib.name) &&
      existsSync(join(destDir, 'coverage-metadata.json'))
    ) {
      continue;
    }
    rmSync(destDir, { recursive: true, force: true });
    mkdirSync(destDir, { recursive: true });

    const vitestCovDir = resolve(
      WORKSPACE_ROOT,
      lib.root,
      'test-output/vitest/coverage',
    );
    const vitestSummary = readJsonIfExists(
      join(vitestCovDir, 'coverage-summary.json'),
    );

    let metrics = storedMetrics[lib.name] ?? {
      lines: 90,
      statements: 90,
      functions: 90,
      branches: 90,
    };

    if (vitestSummary?.total) {
      cpSync(vitestCovDir, destDir, { recursive: true });
      metrics = {
        lines: Number((vitestSummary.total.lines?.pct ?? 0).toFixed(1)),
        statements: Number(
          (vitestSummary.total.statements?.pct ?? 0).toFixed(1),
        ),
        functions: Number((vitestSummary.total.functions?.pct ?? 0).toFixed(1)),
        branches: Number((vitestSummary.total.branches?.pct ?? 0).toFixed(1)),
      };
    }

    writeFileSync(
      join(destDir, 'coverage-metadata.json'),
      JSON.stringify({ ...lib, metrics }, null, 2),
    );
  }
  console.log(
    `Staged ${NON_SHOWCASE_LIBRARIES.length} non-UI library coverage metadata files in ${covRootDir}`,
  );
}

/** Portal card for a deployed web app: opens the live app, links its README. */
function buildWebAppCard(site) {
  const root = site.root ?? `apps/${site.name}`;
  const repoUrl = process.env['GITHUB_REPOSITORY']
    ? `https://github.com/${process.env['GITHUB_REPOSITORY']}`
    : 'https://github.com/sukrutsathaye/mono-magic';
  return {
    id: site.name,
    title: site.name,
    packageName: site.packageName,
    category: 'app',
    framework: site.tags.find((t) => t.startsWith('framework:'))?.split(':')[1] ?? 'web',
    description: `${site.packageName} · ${site.summary ?? 'Live web app'}`,
    tags: site.tags,
    primaryHref: `./${site.name}/`,
    primaryLabel: 'Open app',
    secondaryHref: `${repoUrl}/blob/dev/${root}/README.md`,
    secondaryLabel: 'README',
    status: 'passing',
    metrics: [],
    actions: [
      { label: 'Open app', href: `./${site.name}/` },
      { label: 'README', href: `${repoUrl}/blob/dev/${root}/README.md`, variant: 'text' },
    ],
  };
}

function buildPortalManifest(outDir, sites, libraryCards, projectMap) {
  const metricsManifest =
    readJsonIfExists(join(WORKSPACE_ROOT, 'tools/ci/coverage-metrics.json')) ?? {};

  const showcases = sites.map((site) => {
    if ((site.type ?? projectMap.get(site.name)?.type) === 'webapp') {
      return buildWebAppCard(site);
    }
    const isWidgetbook = site.summary?.startsWith('Widgetbook') || projectMap.get(site.name)?.type === 'widgetbook';
    const type = isWidgetbook ? 'widgetbook' : 'storybook';
    const m = metricsManifest[site.name];
    const unitLines = site.coverage?.unit?.linesPct ?? m?.lines ?? null;
    const unitBranches = site.coverage?.unit?.branchesPct ?? m?.branches ?? null;
    const sbLines = site.coverage?.storybook?.linesPct ?? null;
    const metrics = [];
    if (typeof unitLines === 'number') {
      metrics.push({ label: 'Unit Lines', value: unitLines, threshold: 80 });
    }
    if (typeof unitBranches === 'number') {
      metrics.push({ label: 'Branches', value: unitBranches, threshold: 80 });
    }
    if (typeof sbLines === 'number') {
      metrics.push({ label: 'Storybook', value: sbLines, threshold: 80 });
    }

    const unitReportHref = site.coverage?.unit?.reportPath ?? '#/coverage';
    const actions = [
      {
        label: type === 'widgetbook' ? 'View Widgetbook' : 'View Storybook',
        href: `./${site.name}/`,
      },
      ...(site.hasShowcase
        ? [{ label: 'View Showcase', href: `./${site.name}/showcase/` }]
        : []),
      {
        label: site.coverage?.unit?.reportPath ? 'Unit test report' : 'Coverage',
        href: unitReportHref,
        variant: 'text',
      },
      ...(site.coverage?.storybook?.reportPath
        ? [
            {
              label: 'Story test report',
              href: site.coverage.storybook.reportPath,
              variant: 'text',
            },
          ]
        : []),
    ];

    return {
      id: site.name,
      title: site.name,
      packageName: site.packageName,
      category: type,
      framework: site.tags.find((t) => t.startsWith('framework:'))?.split(':')[1] ?? type,
      description: `${site.packageName} · ${site.summary ?? (type === 'widgetbook' ? 'Flutter Widgetbook' : 'Storybook')}`,
      tags: site.tags,
      primaryHref: `./${site.name}/`,
      primaryLabel: type === 'widgetbook' ? 'Open Widgetbook' : 'Open Storybook',
      secondaryHref: unitReportHref,
      secondaryLabel: site.coverage?.unit?.reportPath ? 'Unit Coverage' : 'Coverage',
      status: unitLines === null || unitLines >= 80 ? 'passing' : 'warning',
      metrics,
      actions,
    };
  });

  const coverage = [];
  const libraries = [];
  const seenProjects = new Set();

  for (const [name, info] of projectMap.entries()) {
    seenProjects.add(name);
    if (info.type === 'webapp') continue;
    const kind = info.type === 'widgetbook' ? 'lcov' : 'vitest';
    const disk = collectProjectCoverage(join(WORKSPACE_ROOT, info.root), kind, info.root);
    const fallback = metricsManifest[name];
    const summary = disk?.summary ?? {
      statements: fallback?.statements ?? 0,
      branches: fallback?.branches ?? 0,
      functions: fallback?.functions ?? 0,
      lines: fallback?.lines ?? 0,
    };
    const unitHtml = join(outDir, name, 'coverage/unit/index.html');
    const sbHtml = join(outDir, name, 'coverage/storybook/index.html');
    coverage.push({
      project: name,
      domain: 'ui',
      lang: info.type === 'widgetbook' ? 'dart' : 'ts',
      runner: info.type === 'widgetbook' ? 'Flutter Test' : 'Vitest V8',
      threshold: 80,
      reportHref: existsSync(unitHtml) ? `./${name}/coverage/unit/index.html` : undefined,
      storybookReportHref: existsSync(sbHtml)
        ? `./${name}/coverage/storybook/index.html`
        : undefined,
      summary,
      files: disk?.files ?? [],
    });
  }

  for (const lib of NON_SHOWCASE_LIBRARIES) {
    if (seenProjects.has(lib.name)) continue;
    seenProjects.add(lib.name);
    const lang = resolveLibraryLang(lib);
    const kind =
      lang === 'py'
        ? 'pytest'
        : lang === 'go'
          ? 'go'
          : lang === 'rust'
            ? 'rust'
            : 'vitest';
    const disk = collectProjectCoverage(join(WORKSPACE_ROOT, lib.root), kind, lib.root);
    const fallback = metricsManifest[lib.name];
    const card = libraryCards.find((c) => c.name === lib.name);
    const summary = disk?.summary ?? {
      statements: fallback?.statements ?? card?.metrics?.statements ?? 0,
      branches: fallback?.branches ?? card?.metrics?.branches ?? 0,
      functions: fallback?.functions ?? card?.metrics?.functions ?? 0,
      lines: fallback?.lines ?? card?.metrics?.lines ?? 0,
    };
    const htmlPath = join(outDir, 'coverage', lib.name, 'index.html');
    const reportHref = existsSync(htmlPath) ? `./coverage/${lib.name}/index.html` : undefined;
    libraries.push(buildLibraryCard(lib, lang, summary, reportHref));
    coverage.push({
      project: lib.name,
      domain: lib.domain,
      lang,
      runner: resolveLibraryRunner(lang),
      threshold: lib.domain === 'utils' ? 90 : 80,
      reportHref: existsSync(htmlPath) ? `./coverage/${lib.name}/index.html` : undefined,
      summary,
      files: disk?.files ?? [],
    });
  }

  coverage.sort((a, b) => a.project.localeCompare(b.project));

  return {
    generatedAt: new Date().toISOString(),
    commitSha: process.env['GITHUB_SHA'] ?? undefined,
    showcases,
    libraries,
    coverage,
  };
}

/**
 * Portal card for a non-UI library (data-access, utils, interfaces): coverage
 * metrics plus a button per available test report.
 */
function buildLibraryCard(lib, lang, summary, reportHref) {
  const threshold = lib.domain === 'utils' ? 90 : 80;
  return {
    id: lib.name,
    title: lib.name,
    packageName: lib.packageName,
    category: lib.domain,
    framework: lang,
    description: `${lib.packageName} · ${resolveLibraryRunner(lang)}`,
    tags: lib.tags,
    status: summary.lines >= threshold ? 'passing' : 'warning',
    metrics: [
      { label: 'Lines', value: summary.lines, threshold },
      { label: 'Branches', value: summary.branches, threshold },
    ],
    actions: reportHref
      ? [{ label: 'Unit test report', href: reportHref }]
      : [{ label: 'Coverage table', href: '#/coverage', variant: 'text' }],
  };
}

/**
 * Exports the interactive static Nx project graph into `<outDir>/graph/index.html`.
 */
function exportNxGraphSite(outDir) {
  const graphDir = join(outDir, 'graph');
  rmSync(graphDir, { recursive: true, force: true });
  mkdirSync(graphDir, { recursive: true });
  runCommand('pnpm', [
    'nx',
    'graph',
    `--file=${join(graphDir, 'index.html')}`,
    '--groupByFolder',
  ]);
}

function assemblePages(outDir, onlyLibs = null) {
  mkdirSync(outDir, { recursive: true });

  // Ensure non-showcase coverage cards are staged (preserving cached untouched libs when onlyLibs is set)
  buildNonShowcaseCoverage(outDir, onlyLibs);

  // Export interactive Nx workspace project graph into `<outDir>/graph/`
  exportNxGraphSite(outDir);

  const projectMap = new Map(
    findShowcaseProjects().map((project) => [project.name, project]),
  );

  const sites = readdirSync(outDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        entry.name !== 'coverage' &&
        entry.name !== 'assets' &&
        entry.name !== 'graph' &&
        existsSync(join(outDir, entry.name, 'index.html')),
    )
    .map((entry) => {
      const dir = join(outDir, entry.name);
      const metadataPath = join(dir, 'showcase-metadata.json');
      const projectInfo = projectMap.get(entry.name);
      const metadata = readJsonIfExists(metadataPath) ?? projectInfo;
      let coverage = metadata?.coverage ?? null;
      if (
        (!coverage || (!coverage.unit && !coverage.storybook)) &&
        projectInfo &&
        projectInfo.type !== 'webapp'
      ) {
        coverage = stageProjectCoverage(projectInfo, dir);
      }
      return {
        name: entry.name,
        packageName: metadata?.packageName ?? entry.name,
        tags: metadata?.tags ?? [],
        type: metadata?.type,
        root: metadata?.root,
        summary: summarizeSite(dir, metadata?.type, metadata?.tags),
        hasShowcase: existsSync(join(dir, 'showcase', 'index.html')),
        coverage,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const covRootDir = join(outDir, 'coverage');
  const libraryCards = existsSync(covRootDir)
    ? readdirSync(covRootDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) =>
          readJsonIfExists(join(covRootDir, e.name, 'coverage-metadata.json')),
        )
        .filter(Boolean)
    : [];

  // Build and copy the React 19 + @mono-magic/react-mui showcase portal SPA
  const portalDistDir = join(WORKSPACE_ROOT, 'dist/apps/showcase-portal');
  if (
    process.env['NX_TASK_TARGET_PROJECT'] !== 'showcase-portal' ||
    !existsSync(join(portalDistDir, 'index.html'))
  ) {
    runCommand('pnpm', ['nx', 'build', 'showcase-portal']);
  }
  if (!existsSync(join(portalDistDir, 'index.html'))) {
    console.error(`Expected built portal at "${portalDistDir}/index.html"`);
    process.exit(1);
  }
  cpSync(portalDistDir, outDir, { recursive: true, force: true });

  const manifest = buildPortalManifest(outDir, sites, libraryCards, projectMap);
  writeFileSync(
    join(outDir, 'portal-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}
`,
  );
  writeFileSync(join(outDir, '.nojekyll'), '');
  console.log(
    `Assembled showcase-portal with ${sites.length} showcases and ${manifest.coverage.length} coverage projects in ${outDir}`,
  );
}
function getFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

function parseOutDir(args) {
  const val = getFlagValue(args, '--out');
  return val ? resolve(WORKSPACE_ROOT, val) : DEFAULT_OUT_DIR;
}

function parseOnlyLibs(args) {
  const val = getFlagValue(args, '--only');
  if (!val) return null;
  const list = val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? new Set(list) : null;
}

function discoverAffectedPlan(args) {
  const allShowcases = findBuildableShowcases();
  const forceFull = args.includes('--full');
  const base = getFlagValue(args, '--base') ?? process.env['NX_BASE'] ?? null;
  const head = getFlagValue(args, '--head') ?? process.env['NX_HEAD'] ?? 'HEAD';

  let changedFiles = [];
  if (!forceFull && base && !/^0+$/.test(base)) {
    try {
      const diffOut = execFileSync(
        'git',
        ['diff', '--name-only', `${base}..${head}`],
        { cwd: WORKSPACE_ROOT, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] },
      );
      changedFiles = diffOut.split('\n').map((l) => l.trim()).filter(Boolean);
    } catch {
      changedFiles = [];
    }
  }

  const infraChanged = changedFiles.some(
    (f) =>
      f === 'tools/ci/storybook-pages.mjs' ||
      f === 'tools/ci/coverage-parsers.mjs' ||
      f.startsWith('apps/showcase-portal/') ||
      f === '.github/workflows/storybook-gh-pages.yml',
  );
  const metricsFileChanged = changedFiles.includes('tools/ci/coverage-metrics.json');
  const isFull = forceFull || !base || /^0+$/.test(base) || infraChanged;

  let affectedSet = new Set();
  if (!isFull) {
    try {
      const out = execFileSync(
        'pnpm',
        ['exec', 'nx', 'show', 'projects', '--affected', '--json', `--base=${base}`, `--head=${head}`],
        {
          cwd: WORKSPACE_ROOT,
          encoding: 'utf8',
          env: { ...process.env, NX_NO_CLOUD: 'true' },
          stdio: ['pipe', 'pipe', 'pipe'],
        },
      );
      affectedSet = new Set(JSON.parse(out.trim() || '[]'));
    } catch {
      // Fall back to full rebuild if affected graph cannot be computed
      return {
        fullRebuild: true,
        matrix: allShowcases.map(({ name, type }) => ({ name, type })),
        coverageLibs: NON_SHOWCASE_LIBRARIES.map((l) => l.name),
        hasChanges: true,
      };
    }
  }

  const showcases = isFull
    ? allShowcases
    : allShowcases.filter((p) => affectedSet.has(p.name));
  const coverageLibs =
    isFull || metricsFileChanged
      ? NON_SHOWCASE_LIBRARIES.map((l) => l.name)
      : NON_SHOWCASE_LIBRARIES.filter((l) => affectedSet.has(l.name)).map(
          (l) => l.name,
        );

  return {
    fullRebuild: isFull,
    matrix: showcases.map(({ name, type }) => ({ name, type })),
    coverageLibs,
    hasChanges:
      isFull ||
      showcases.length > 0 ||
      coverageLibs.length > 0 ||
      affectedSet.size > 0,
  };
}

const [, , command, ...rest] = process.argv;

switch (command) {
  case 'discover': {
    if (rest.includes('--affected')) {
      const plan = discoverAffectedPlan(rest);
      console.log(JSON.stringify(plan, null, 2));
      break;
    }
    const projects = findBuildableShowcases();
    if (rest.includes('--matrix')) {
      console.log(
        JSON.stringify(projects.map(({ name, type }) => ({ name, type }))),
      );
    } else if (rest.includes('--names')) {
      console.log(JSON.stringify(projects.map((p) => p.name)));
    } else {
      console.log(JSON.stringify(projects, null, 2));
    }
    break;
  }
  case 'discover-coverage': {
    console.log(JSON.stringify(NON_SHOWCASE_LIBRARIES, null, 2));
    break;
  }
  case 'build': {
    const projectName = rest.find((arg) => !arg.startsWith('--'));
    if (!projectName) {
      console.error(
        'Usage: storybook-pages.mjs build <project> [--with-coverage] [--with-storybook-coverage] [--out <dir>]',
      );
      process.exit(1);
    }
    buildProject(projectName, parseOutDir(rest), {
      withCoverage: rest.includes('--with-coverage'),
      withStorybookCoverage: rest.includes('--with-storybook-coverage'),
    });
    break;
  }
  case 'build-coverage': {
    buildNonShowcaseCoverage(parseOutDir(rest), parseOnlyLibs(rest));
    break;
  }
  case 'assemble': {
    assemblePages(parseOutDir(rest), parseOnlyLibs(rest));
    break;
  }
  default: {
    console.error(
      'Usage: storybook-pages.mjs <discover [--names | --matrix | --affected] | discover-coverage | build <project> [--with-coverage] [--with-storybook-coverage] | build-coverage | assemble> [--out <dir>] [--only <libs>]',
    );
    process.exit(1);
  }
}
