import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const require = createRequire(import.meta.url);
const reactNativeWebEntry = join(
  dirname(require.resolve('react-native-web/package.json')),
  'dist/index.js'
);
const reactNativePaperEntry = join(
  dirname(require.resolve('react-native-paper/package.json')),
  'lib/module/index.js'
);
const safeAreaContextEntry = join(
  dirname(require.resolve('react-native-safe-area-context/package.json')),
  'lib/module/index.js'
);
const VIRTUAL_VECTOR_ICONS_ID = '\0virtual:expo-vector-icons-stub';

function rnPaperWebPlugin(): Plugin {
  return {
    name: 'rn-paper-web',
    enforce: 'pre',
    resolveId(id) {
      if (id.startsWith('@expo/vector-icons')) {
        return VIRTUAL_VECTOR_ICONS_ID;
      }
      return null;
    },
    load(id) {
      if (id === VIRTUAL_VECTOR_ICONS_ID) {
        return 'export default null;';
      }
      return null;
    },
    transform(code, id) {
      if (
        id.includes('react-native-paper') &&
        id.includes('MaterialCommunityIcon')
      ) {
        return code
          .replace(
            "require('@expo/vector-icons/MaterialCommunityIcons')",
            '({ default: null })'
          )
          .replace(
            "require('@react-native-vector-icons/material-design-icons')",
            '({ default: null })'
          )
          .replace(
            "require('react-native-vector-icons/MaterialCommunityIcons')",
            '({ default: null })'
          );
      }
      return null;
    },
  };
}

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/sandbox-expo',
  plugins: [rnPaperWebPlugin(), react()],
  define: {
    __DEV__: false,
  },
  resolve: {
    alias: {
      'react-native': reactNativeWebEntry,
      'react-native-paper': reactNativePaperEntry,
      'react-native-safe-area-context': safeAreaContextEntry,
    },
    extensions: [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
      '.json',
    ],
  },
  test: {
    name: 'sandbox-expo',
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    server: {
      deps: {
        inline: [
          /react-native-paper/,
          /react-native-safe-area-context/,
          /react-native-web/,
        ],
      },
    },
    coverage: {
      enabled: true,
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      include: ['src/components/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{spec,test}.{ts,tsx}'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
      },
    },
  },
}));
