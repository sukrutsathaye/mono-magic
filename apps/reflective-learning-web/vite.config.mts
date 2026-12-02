/// <reference types='vitest' />
import { join } from 'node:path';
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/reflective-learning-web',
  plugins: [
    angular({
      tsconfig: join(import.meta.dirname, 'tsconfig.vitest.json'),
    }),
  ],
  test: {
    name: 'reflective-learning-web',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    reporters: ['default'],
    coverage: {
      enabled: true,
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      // Pages only bind templates to feature controllers (unit-tested in
      // features-ts-reflective-learning) and are covered by the Playwright journey.
      include: ['src/app/core/**/*.ts', 'src/app/app.ts'],
      exclude: ['src/app/**/*.spec.ts'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
      },
    },
  },
}));
