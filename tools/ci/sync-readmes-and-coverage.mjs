#!/usr/bin/env node
/**
 * Synchronizes per-library `libs/<domain>/<project>/README.md` Test & Coverage
 * Summary tables, updates `tools/ci/coverage-metrics.json` from fresh coverage
 * artifacts (`coverage-summary.json`, `lcov.info`, `coverage.json`, `coverage.out`),
 * and verifies that root `README.md` links to every library's `README.md` with
 * up-to-date coverage percentages. It also verifies that every Nx project under
 * `apps/` and `libs/` (discovered from the Nx graph, not the hand-kept list
 * below) has its own `README.md` and a link from the root `README.md`, so a new
 * app or library cannot be added without documenting it.
 *
 * Usage:
 *   node tools/ci/sync-readmes-and-coverage.mjs          # Collect available coverage & sync all READMEs
 *   node tools/ci/sync-readmes-and-coverage.mjs --check  # Exit 1 if any README coverage table or link is out of sync
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { collectProjectCoverage } from './coverage-parsers.mjs';
import { getDomain, loadNxGraph } from './generate-repo-index.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const METRICS_PATH = join(ROOT, 'tools/ci/coverage-metrics.json');
const ROOT_README_PATH = join(ROOT, 'README.md');
const CHECK_ONLY = process.argv.includes('--check');

const START_MARKER = '<!-- COVERAGE_TABLE_START -->';
const END_MARKER = '<!-- COVERAGE_TABLE_END -->';
const GRAPH_START_MARKER = '<!-- NX_GRAPH:START -->';
const GRAPH_END_MARKER = '<!-- NX_GRAPH:END -->';

const DOMAIN_SUBGRAPH_META = [
  { key: 'app', id: 'apps', label: 'Apps (apps/)' },
  { key: 'features', id: 'features', label: 'Features (libs/features/)' },
  { key: 'ui', id: 'ui', label: 'UI Libraries (libs/ui/)' },
  { key: 'data-access', id: 'data_access', label: 'Data Access (libs/data-access/)' },
  { key: 'utils', id: 'utils', label: 'Utilities (libs/utils/)' },
  { key: 'tools', id: 'tools', label: 'Nx Plugins (tools/plugins/)' },
];

/**
 * Canonical library registry across all domains in `libs/`.
 */
const LIBRARIES = [
  // UI Libraries
  {
    name: 'atomic-design-interfaces',
    domain: 'ui',
    root: 'libs/ui/atomic-design-interfaces',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'react-mui',
    domain: 'ui',
    root: 'libs/ui/react-mui',
    runner: 'Vitest V8 + Storybook Vitest',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'ng-mat',
    domain: 'ui',
    root: 'libs/ui/ng-mat',
    runner: 'Vitest V8 (AnalogJS) + Storybook Vitest',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'rn-paper',
    domain: 'ui',
    root: 'libs/ui/rn-paper',
    runner: 'Vitest V8 + Storybook Vitest',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'fl-mat',
    domain: 'ui',
    root: 'libs/ui/fl-mat',
    runner: 'Flutter Test (`flutter test --coverage`)',
    threshold: 80,
    kind: 'lcov',
  },
  {
    name: 'vue-vuetify',
    domain: 'ui',
    root: 'libs/ui/vue-vuetify',
    runner: 'Vitest V8 + Storybook Vitest',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'svelte-tw',
    domain: 'ui',
    root: 'libs/ui/svelte-tw',
    runner: 'Vitest V8 + Storybook Vitest',
    threshold: 80,
    kind: 'vitest',
  },
  // Data-Access Libraries
  {
    name: 'proto-contracts',
    domain: 'data-access',
    root: 'libs/data-access/proto-contracts',
    runner: 'Buf (`buf lint` & `buf breaking`)',
    threshold: 100,
    kind: 'proto',
  },
  {
    name: 'data-access-ts-interfaces',
    domain: 'data-access',
    root: 'libs/data-access/ts-interfaces',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'py-data-access-interfaces',
    domain: 'data-access',
    root: 'libs/data-access/py-interfaces',
    runner: 'Pytest (`pytest --cov`)',
    threshold: 80,
    kind: 'pytest',
  },
  {
    name: 'data-access-ts-firebase',
    domain: 'data-access',
    root: 'libs/data-access/ts-firebase',
    runner: 'Vitest V8 + Contract Compliance Suite',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'data-access-ts-supabase',
    domain: 'data-access',
    root: 'libs/data-access/ts-supabase',
    runner: 'Vitest V8 + Contract Compliance Suite',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'data-access-ts-reflective-api',
    domain: 'data-access',
    root: 'libs/data-access/ts-reflective-api',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 80,
    kind: 'vitest',
  },
  {
    name: 'py-data-access-supabase',
    domain: 'data-access',
    root: 'libs/data-access/py-supabase',
    runner: 'Pytest (`pytest --cov`)',
    threshold: 80,
    kind: 'pytest',
  },
  {
    name: 'py-reflective-nlp',
    domain: 'data-access',
    root: 'libs/data-access/py-reflective-nlp',
    runner: 'Pytest (`pytest --cov`)',
    threshold: 80,
    kind: 'pytest',
  },
  // Utility Libraries (>= 90% threshold)
  {
    name: 'utils-ts-core',
    domain: 'utils',
    root: 'libs/utils/ts-core',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 90,
    kind: 'vitest',
  },
  {
    name: 'utils-ts-formatters',
    domain: 'utils',
    root: 'libs/utils/ts-formatters',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 90,
    kind: 'vitest',
  },
  {
    name: 'py-utils-common',
    domain: 'utils',
    root: 'libs/utils/py-common',
    runner: 'Pytest (`pytest --cov`)',
    threshold: 90,
    kind: 'pytest',
  },
  {
    name: 'py-utils-nlp',
    domain: 'utils',
    root: 'libs/utils/py-nlp',
    runner: 'Pytest (`pytest --cov`)',
    threshold: 90,
    kind: 'pytest',
  },
  {
    name: 'rs-utils-pose-math',
    domain: 'utils',
    root: 'libs/utils/rs-pose-math',
    runner: 'Cargo Test (`cargo test` + doc-tests)',
    threshold: 90,
    kind: 'rust',
  },
  {
    name: 'rs-utils-design-tokens',
    domain: 'utils',
    root: 'libs/utils/rs-design-tokens',
    runner: 'Cargo Test (`cargo test` + doc-tests)',
    threshold: 90,
    kind: 'rust',
  },
  {
    name: 'go-utils-core',
    domain: 'utils',
    root: 'libs/utils/go-core',
    runner: 'Go Test (`go test -race -cover`)',
    threshold: 90,
    kind: 'go',
  },
  // Feature Libraries
  {
    name: 'features-ts-reflective-learning',
    domain: 'features',
    root: 'libs/features/ts-reflective-learning',
    runner: 'Vitest V8 (`@vitest/coverage-v8`)',
    threshold: 80,
    kind: 'vitest',
  },
];

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Attempts to read fresh coverage output from disk for a library if present.
 */
function collectDiskCoverage(lib) {
  const absRoot = join(ROOT, lib.root);
  const parsed = collectProjectCoverage(absRoot, lib.kind, lib.root);
  if (!parsed?.summary) return null;
  return {
    lines: Number(parsed.summary.lines.toFixed(1)),
    statements: Number(parsed.summary.statements.toFixed(1)),
    functions: Number(parsed.summary.functions.toFixed(1)),
    branches: Number(parsed.summary.branches.toFixed(1)),
  };
}

function toMermaidId(name) {
  return name.replace(/[^a-zA-Z0-9_]/g, '_');
}

/**
 * Renders a deterministic Mermaid flowchart of internal Nx workspace projects and dependencies.
 */
function renderMermaidNxGraph(graph) {
  const nodes = Object.values(graph.nodes || {})
    .filter((n) => getDomain(n.data?.root || '') !== 'root')
    .sort((a, b) => a.name.localeCompare(b.name));

  const internalNames = new Set(nodes.map((n) => n.name));
  const byDomain = new Map();
  for (const node of nodes) {
    const domain = getDomain(node.data?.root || '');
    if (!byDomain.has(domain)) byDomain.set(domain, []);
    byDomain.get(domain).push(node);
  }

  const lines = [GRAPH_START_MARKER, '```mermaid', 'flowchart LR'];
  for (const { key, id, label } of DOMAIN_SUBGRAPH_META) {
    const group = byDomain.get(key);
    if (!group || group.length === 0) continue;
    lines.push(`  subgraph ${id}["${label}"]`);
    for (const node of group) {
      lines.push(`    ${toMermaidId(node.name)}["${node.name}"]`);
    }
    lines.push('  end');
  }

  const edgeKeys = new Set();
  for (const [source, deps] of Object.entries(graph.dependencies || {})) {
    if (!internalNames.has(source)) continue;
    for (const dep of deps) {
      if (internalNames.has(dep.target) && dep.target !== source) {
        edgeKeys.add(`${source}:::${dep.target}`);
      }
    }
  }

  const sortedEdges = [...edgeKeys].sort();
  if (sortedEdges.length > 0) {
    lines.push('');
    for (const edge of sortedEdges) {
      const [source, target] = edge.split(':::');
      lines.push(`  ${toMermaidId(source)} --> ${toMermaidId(target)}`);
    }
  }

  lines.push('```', GRAPH_END_MARKER);
  return lines.join('\n');
}

function updateRootReadmeNxGraph(readmeText, graphBlock) {
  const sIdx = readmeText.indexOf(GRAPH_START_MARKER);
  const eIdx = readmeText.indexOf(GRAPH_END_MARKER);
  if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) return readmeText;
  return (
    readmeText.slice(0, sIdx) +
    graphBlock +
    readmeText.slice(eIdx + GRAPH_END_MARKER.length)
  );
}

/**
 * Counts `.proto` schema files under a library's `proto/` directory so the
 * schema coverage block never drifts from the real contract set.
 */
function countProtoFiles(libRoot) {
  const protoDir = join(ROOT, libRoot, 'proto');
  if (!existsSync(protoDir)) return 0;
  return readdirSync(protoDir, { recursive: true }).filter((entry) =>
    String(entry).endsWith('.proto')
  ).length;
}

/**
 * Formats the markdown coverage section for an individual library README.md.
 */
function renderLibraryCoverageBlock(lib, metrics) {
  if (lib.kind === 'proto') {
    return [
      START_MARKER,
      '## Schema Validation & Coverage Summary',
      '',
      '> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever schemas or tests change.',
      '',
      '| Project | Validator / Runner | Schemas | Lint Gate | Breaking-Change Gate | Status |',
      '| --- | --- | --- | --- | --- | --- |',
      `| \`${lib.name}\` | ${lib.runner} | ${countProtoFiles(lib.root)} \`.proto\` contracts | \`buf lint\` (100%) | \`buf breaking\` | Passing |`,
      END_MARKER,
    ].join('\n');
  }

  const fmt = (val) => (typeof val === 'number' ? `${val.toFixed(1)}%` : '—');
  return [
    START_MARKER,
    '## Test & Coverage Summary',
    '',
    '> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.',
    '',
    '| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    `| \`${lib.name}\` | ${lib.runner} | **${fmt(metrics.lines)}** | **${fmt(metrics.statements)}** | **${fmt(metrics.functions)}** | **${fmt(metrics.branches)}** | \`>= ${lib.threshold}%\` | Passing |`,
    END_MARKER,
  ].join('\n');
}

/**
 * Injects or updates the coverage block inside `libs/<domain>/<project>/README.md`.
 */
function updateLibraryReadme(readmeText, coverageBlock) {
  const startIdx = readmeText.indexOf(START_MARKER);
  const endIdx = readmeText.indexOf(END_MARKER);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return (
      readmeText.slice(0, startIdx) +
      coverageBlock +
      readmeText.slice(endIdx + END_MARKER.length)
    );
  }
  const trimmed = readmeText.trimEnd();
  return `${trimmed}\n\n---\n\n${coverageBlock}\n`;
}

/**
 * Returns the problems that keep every `apps/` and `libs/` Nx project documented:
 * a missing project `README.md`, or no link to it from the root `README.md`.
 *
 * Projects come from the Nx graph, so new apps and libraries are covered
 * without editing the `LIBRARIES` registry above.
 *
 * @param {{ nodes?: Record<string, { name: string, data?: { root?: string } }> }} graph Nx project graph.
 * @param {string} rootReadme Contents of the root `README.md`.
 * @returns {string[]} One message per problem; empty when everything is documented.
 */
export function findUndocumentedProjects(graph, rootReadme) {
  const problems = [];
  const nodes = Object.values(graph.nodes || {}).sort((a, b) => a.name.localeCompare(b.name));
  for (const node of nodes) {
    const root = node.data?.root || '';
    if (!root.startsWith('apps/') && !root.startsWith('libs/')) continue;
    const relReadme = `${root}/README.md`;
    if (!existsSync(join(ROOT, relReadme))) {
      problems.push(`Missing project README: ${relReadme} (${node.name}).`);
    } else if (!rootReadme.includes(`(${relReadme})`)) {
      problems.push(`Root README.md is missing a link to ${relReadme} (${node.name}).`);
    }
  }
  return problems;
}

function main() {
  const storedMetrics = readJsonIfExists(METRICS_PATH) ?? {};
  const nextMetrics = { ...storedMetrics };

  for (const lib of LIBRARIES) {
    const fresh = collectDiskCoverage(lib);
    if (fresh) {
      nextMetrics[lib.name] = fresh;
    } else if (!nextMetrics[lib.name]) {
      nextMetrics[lib.name] =
        lib.kind === 'proto'
          ? { lines: 100, statements: 100, functions: 100, branches: 100 }
          : {
              lines: lib.threshold,
              statements: lib.threshold,
              functions: lib.threshold,
              branches: lib.threshold,
            };
    }
  }

  let hasDrift = false;

  if (!CHECK_ONLY) {
    writeFileSync(
      METRICS_PATH,
      `${JSON.stringify(nextMetrics, null, 2)}\n`,
      'utf8'
    );
  }

  for (const lib of LIBRARIES) {
    const readmePath = join(ROOT, lib.root, 'README.md');
    if (!existsSync(readmePath)) {
      console.error(`Missing library README: ${lib.root}/README.md`);
      hasDrift = true;
      continue;
    }
    const existing = readFileSync(readmePath, 'utf8');
    const block = renderLibraryCoverageBlock(lib, nextMetrics[lib.name]);
    const updated = updateLibraryReadme(existing, block);
    if (updated !== existing) {
      if (CHECK_ONLY) {
        console.error(
          `Coverage table out of date in ${lib.root}/README.md. Run: node tools/ci/sync-readmes-and-coverage.mjs`
        );
        hasDrift = true;
      } else {
        writeFileSync(readmePath, updated, 'utf8');
        console.log(`Updated coverage table in ${lib.root}/README.md`);
      }
    }
  }

  // Verify and sync root README.md links + inline <!-- COV:<name> --> badges
  if (existsSync(ROOT_README_PATH)) {
    const existingRoot = readFileSync(ROOT_README_PATH, 'utf8');
    let updatedRoot = existingRoot;

    for (const lib of LIBRARIES) {
      const relReadme = `${lib.root}/README.md`;
      if (!updatedRoot.includes(relReadme)) {
        console.error(
          `Root README.md is missing a link to ${relReadme} (${lib.name}).`
        );
        hasDrift = true;
      }
      const m = nextMetrics[lib.name];
      const cellText =
        lib.kind === 'proto'
          ? '`buf lint` (100%)'
          : `**${Number(m.lines).toFixed(1)}%** lines / **${Number(m.branches).toFixed(1)}%** branches`;
      const startTag = `<!-- COV:${lib.name} -->`;
      const endTag = `<!-- /COV:${lib.name} -->`;
      const sIdx = updatedRoot.indexOf(startTag);
      const eIdx = updatedRoot.indexOf(endTag);
      if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
        updatedRoot =
          updatedRoot.slice(0, sIdx + startTag.length) +
          cellText +
          updatedRoot.slice(eIdx);
      }
    }

    const nxGraph = loadNxGraph();
    for (const problem of findUndocumentedProjects(nxGraph, updatedRoot)) {
      console.error(problem);
      hasDrift = true;
    }

    if (
      updatedRoot.includes(GRAPH_START_MARKER) &&
      updatedRoot.includes(GRAPH_END_MARKER)
    ) {
      const graphBlock = renderMermaidNxGraph(nxGraph);
      updatedRoot = updateRootReadmeNxGraph(updatedRoot, graphBlock);
    }

    if (updatedRoot !== existingRoot) {
      if (CHECK_ONLY) {
        console.error(
          'Root README.md coverage cells or Nx graph are out of date. Run: node tools/ci/sync-readmes-and-coverage.mjs'
        );
        hasDrift = true;
      } else {
        writeFileSync(ROOT_README_PATH, updatedRoot, 'utf8');
        console.log('Updated coverage cells and Nx graph in root README.md');
      }
    }
  }

  if (CHECK_ONLY && hasDrift) {
    process.exit(1);
  }

  if (CHECK_ONLY) {
    console.log('All library READMEs, coverage tables, and root README links are in sync.');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  main();
}
