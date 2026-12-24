#!/usr/bin/env node
/**
 * Builds the sandbox-expo web export for the GitHub Pages portal (Apps tab).
 *
 * Runs `expo export --platform web` with the app served under
 * `$PAGES_BASE_PATH/sandbox-expo/` into `dist/apps/sandbox-expo/browser`.
 * It needs no hosted config, so `--check` always passes.
 *
 * Usage: node apps/sandbox-expo/scripts/build-pages.mjs [--check]
 */
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE_ROOT = resolve(APP_DIR, '../..');

/**
 * Base URL of the app inside the portal, without a trailing slash as Expo expects.
 *
 * @param {string} [basePath] - Pages base path such as `/mono-magic`.
 * @returns {string} For example `/mono-magic/sandbox-expo`.
 */
export function pagesBaseUrl(basePath = process.env['PAGES_BASE_PATH'] ?? '') {
  const trimmed = basePath.replace(/(?<!\/)\/+$/, '');
  const prefix = trimmed === '' || trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${prefix}/sandbox-expo`;
}

function main(args) {
  if (args.includes('--check')) {
    process.exit(0);
  }
  execFileSync(
    'pnpm',
    ['exec', 'expo', 'export', '--platform', 'web', '--output-dir', join(WORKSPACE_ROOT, 'dist/apps/sandbox-expo/browser')],
    { cwd: APP_DIR, stdio: 'inherit', env: { ...process.env, EXPO_PAGES_BASE_URL: pagesBaseUrl() } },
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
