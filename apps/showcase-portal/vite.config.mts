/// <reference types="vitest/config" />
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  root: import.meta.dirname,
  base: './',
  cacheDir: '../../node_modules/.vite/apps/showcase-portal',
  plugins: [react()],
  build: {
    outDir: resolve(import.meta.dirname, '../../dist/apps/showcase-portal'),
    emptyOutDir: true,
    reportCompressedSize: true,
  },
  test: {
    name: 'showcase-portal',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    reporters: ['default'],
    coverage: {
      enabled: true,
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      include: ['src/app/**/*.{ts,tsx}'],
      exclude: ['src/app/**/*.{spec,test}.{ts,tsx}'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
      },
    },
  },
}));
