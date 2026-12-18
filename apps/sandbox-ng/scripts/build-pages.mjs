#!/usr/bin/env node
/**
 * Builds sandbox-ng for the GitHub Pages portal (Apps tab) with a base href of
 * `$PAGES_BASE_PATH/sandbox-ng/`, into `dist/apps/sandbox-ng/browser`.
 * It needs no hosted config, so `--check` always passes.
 *
 * Usage: node apps/sandbox-ng/scripts/build-pages.mjs [--check]
 */
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKSPACE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Base href of the app inside the portal.
 *
 * @param {string} [basePath] - Pages base path such as `/mono-magic`.
 * @returns {string} For example `/mono-magic/sandbox-ng/`.
 */
export function pagesBaseHref(basePath = process.env['PAGES_BASE_PATH'] ?? '') {
  const trimmed = basePath.replace(/(?<!\/)\/+$/, '');
  const prefix = trimmed === '' || trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${prefix}/sandbox-ng/`;
}

function main(args) {
  if (args.includes('--check')) {
    process.exit(0);
  }
  execFileSync(
    'pnpm',
    ['exec', 'nx', 'run', 'sandbox-ng:build', `--baseHref=${pagesBaseHref()}`, '--skip-nx-cache'],
    { cwd: WORKSPACE_ROOT, stdio: 'inherit' },
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
