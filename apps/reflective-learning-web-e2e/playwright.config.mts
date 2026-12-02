import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { getReadyUrl, workspaceRoot } from '@nx/devkit';

// getReadyUrl moves the address to the port the dev server task reported.
const baseURL = process.env['BASE_URL'] || getReadyUrl('http://localhost:4200');
// Lets sandboxes with a preinstalled Chromium skip `playwright install`.
const executablePath = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH'] || undefined;

/**
 * Journeys run against the real stack: the local Supabase emulator
 * (`api-reflective-learning:emulator-up` + `seed`) must already be up.
 * Playwright starts the API with the offline hash embedder and the app.
 *
 * Generated as a .mts file so Node forces ESM regardless of workspace `type`.
 */
export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  // The journeys share seeded data, so tests in a file run in order (one file today).
  fullyParallel: false,
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: [
    {
      // Direct uvicorn (no --reload) so Playwright can stop it cleanly.
      command: 'uv run --package api-reflective-learning uvicorn api_reflective_learning.main:app --port 8000',
      url: 'http://127.0.0.1:8000/healthz',
      env: { REFLECTIVE_EMBEDDING_BACKEND: 'hash' },
      // Always our own copy, so grading uses the offline embedder; stop a local API on :8000 first.
      reuseExistingServer: false,
      timeout: 180_000,
      cwd: workspaceRoot,
    },
    {
      // `nx e2e` already starts this through dependsOn; kept for bare `playwright test`.
      command: 'pnpm exec nx run reflective-learning-web:serve',
      url: baseURL,
      reuseExistingServer: true,
      timeout: 180_000,
      cwd: workspaceRoot,
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { executablePath } },
    },
  ],
});
