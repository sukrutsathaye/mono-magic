#!/usr/bin/env node
/**
 * Cross-library showcase parity check.
 *
 * Every UI library's showcase is built from its own story files (Storybook) or use
 * cases (Widgetbook), so a component reaches the showcase exactly when it has stories.
 * This check compares those files with the shared contracts in
 * `libs/ui/atomic-design-interfaces` and fails when a library lacks examples for a
 * core contract (every atom, every molecule and the core organisms). Domain
 * organisms and templates are reported but not required everywhere.
 *
 * Usage: `node tools/ci/showcase-parity.mjs [--json]`
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const UI_ROOT = join(ROOT, 'libs/ui');
const CONTRACTS_ROOT = join(UI_ROOT, 'atomic-design-interfaces/src/lib');

/** Tiers whose contracts are all required in every library. */
export const REQUIRED_TIERS = ['atoms', 'molecules'];

/** Organisms every library implements; the rest are domain organisms. */
export const CORE_ORGANISMS = [
  'auth-form',
  'data-table',
  'navbar',
  'notification-feed',
  'showcase-catalog',
  'sidebar',
];

const TIERS = ['atoms', 'molecules', 'organisms', 'templates'];

/**
 * UI libraries and where their showcase examples come from.
 * `catalog` is the showcase module that must load every example file.
 */
export const LIBRARIES = [
  { name: 'react-mui', examples: 'src/lib', suffix: '.stories.tsx', catalog: 'showcase/stories.ts' },
  { name: 'rn-paper', examples: 'src/lib', suffix: '.stories.tsx', catalog: 'showcase/stories.ts' },
  { name: 'vue-vuetify', examples: 'src/lib', suffix: '.stories.ts', catalog: 'showcase/stories.ts' },
  { name: 'svelte-tw', examples: 'src/lib', suffix: '.stories.ts', catalog: 'showcase/stories.ts' },
  { name: 'ng-mat', examples: 'src/lib', suffix: '.stories.ts', catalog: 'showcase/stories.ts' },
  { name: 'fl-mat', examples: 'lib/showcase/examples', suffix: '_use_cases.dart', catalog: 'lib/showcase/catalog.dart' },
];

/**
 * Normalizes an example file name to a contract id.
 *
 * @param {string} fileName - e.g. `MagicDatePicker.stories.ts`, `date-picker.component.stories.ts`, `date_picker_use_cases.dart`.
 * @param {string} suffix - The library's example file suffix.
 * @returns {string} The kebab-case contract id, e.g. `date-picker`.
 */
export function exampleId(fileName, suffix) {
  const base = fileName.slice(0, -suffix.length).replace(/\.component$/, '').replace(/^Magic/, '');
  return base
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replaceAll('_', '-')
    .toLowerCase();
}

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/**
 * Lists contract ids by tier from the interfaces library.
 *
 * @param {string} [root] - The contracts `src/lib` folder.
 * @returns {Record<string, string[]>} Contract ids per tier.
 */
export function readContracts(root = CONTRACTS_ROOT) {
  return Object.fromEntries(
    TIERS.map((tier) => [
      tier,
      walk(join(root, tier))
        .map((path) => path.split('/').pop() ?? '')
        .filter((name) => name.endsWith('.interface.ts'))
        .map((name) => name.slice(0, -'.interface.ts'.length))
        .sort(),
    ]),
  );
}

/**
 * Returns the contract ids a library must show.
 *
 * @param {Record<string, string[]>} contracts - Contract ids per tier.
 * @returns {string[]} Required ids, sorted.
 */
export function requiredContracts(contracts) {
  const required = REQUIRED_TIERS.flatMap((tier) => contracts[tier] ?? []);
  const organisms = (contracts.organisms ?? []).filter((id) => CORE_ORGANISMS.includes(id));
  return [...required, ...organisms].sort();
}

/**
 * Lists the contract ids a library has examples for, from files under its tier folders.
 *
 * @param {{ examples: string, suffix: string }} library - The library entry.
 * @param {string} libraryRoot - The library folder.
 * @returns {string[]} Contract ids with examples, sorted and unique.
 */
export function libraryExamples(library, libraryRoot) {
  const ids = exampleFiles(library, libraryRoot).map((name) => exampleId(name, library.suffix));
  return [...new Set(ids)].sort();
}

/**
 * Lists a library's example file names under its tier folders.
 *
 * @param {{ examples: string, suffix: string }} library - The library entry.
 * @param {string} libraryRoot - The library folder.
 * @returns {string[]} File names, e.g. `MagicButton.stories.ts`.
 */
export function exampleFiles(library, libraryRoot) {
  const base = join(libraryRoot, library.examples);
  return TIERS.flatMap((tier) =>
    walk(join(base, tier))
      .map((path) => path.split('/').pop() ?? '')
      .filter((name) => name.endsWith(library.suffix)),
  );
}

/**
 * Returns whether a showcase catalog loads every example file.
 *
 * TS catalogs must glob the story files, so new stories appear automatically.
 * The Flutter catalog must import each use-case file by name.
 *
 * @param {string} catalog - The catalog module's source.
 * @param {{ suffix: string }} library - The library entry.
 * @param {string[]} exampleFiles - Example file names under the tier folders.
 * @returns {boolean} True when every example reaches the showcase.
 */
export function catalogLoadsExamples(catalog, library, exampleFiles) {
  if (!catalog) return false;
  if (library.suffix.endsWith('.dart')) return exampleFiles.every((file) => catalog.includes(file));
  return /import\.meta\.glob[^\n]*\*\.stories\.tsx?'/.test(catalog);
}

/**
 * Compares every library with the required contracts.
 *
 * @param {object} [options] - Overrides for tests.
 * @param {Record<string, string[]>} [options.contracts] - Contract ids per tier.
 * @param {typeof LIBRARIES} [options.libraries] - Libraries to check.
 * @param {string} [options.uiRoot] - Folder holding the libraries.
 * @returns {{ name: string, examples: number, missing: string[], extra: string[], catalogLoadsExamples: boolean }[]} One result per library.
 */
export function checkParity({ contracts = readContracts(), libraries = LIBRARIES, uiRoot = UI_ROOT } = {}) {
  const required = requiredContracts(contracts);
  const known = new Set(TIERS.flatMap((tier) => contracts[tier] ?? []));
  return libraries.map((library) => {
    const root = join(uiRoot, library.name);
    const examples = libraryExamples(library, root);
    const catalogPath = join(root, library.catalog);
    const catalog = existsSync(catalogPath) ? readFileSync(catalogPath, 'utf8') : '';
    return {
      name: library.name,
      examples: examples.length,
      missing: required.filter((id) => !examples.includes(id)),
      extra: examples.filter((id) => !known.has(id)),
      catalogLoadsExamples: catalogLoadsExamples(catalog, library, exampleFiles(library, root)),
    };
  });
}

/**
 * Formats the parity results as a table plus error lines.
 *
 * @param {ReturnType<typeof checkParity>} results - Results from `checkParity`.
 * @returns {{ text: string, ok: boolean }} The report and whether every library passes.
 */
export function formatReport(results) {
  const lines = ['Library       Components  Missing core contracts'];
  let ok = true;
  for (const result of results) {
    if (result.missing.length > 0 || !result.catalogLoadsExamples) ok = false;
    lines.push(`${result.name.padEnd(14)}${String(result.examples).padEnd(12)}${result.missing.join(', ') || '-'}`);
  }
  for (const result of results) {
    if (!result.catalogLoadsExamples) {
      lines.push(`::error::${result.name}'s showcase catalog does not load every story or use-case file`);
    }
    for (const id of result.missing) {
      lines.push(`::error::${result.name} has no stories or use cases for the core contract "${id}", so its showcase lacks it`);
    }
    for (const id of result.extra) lines.push(`note: ${result.name} shows "${id}", which has no shared contract`);
  }
  return { text: lines.join('\n'), ok };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = checkParity();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    const { text, ok } = formatReport(results);
    console.log(text);
    if (!ok) process.exitCode = 1;
  }
}
