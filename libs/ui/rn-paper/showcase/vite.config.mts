import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const require = createRequire(import.meta.url);
const showcaseRoot = import.meta.dirname;
const libraryRoot = resolve(showcaseRoot, '..');
const webEntry = join(dirname(require.resolve('react-native-web/package.json')), 'dist/index.js');
const paperEntry = join(dirname(require.resolve('react-native-paper/package.json')), 'lib/module/index.js');
const safeAreaEntry = join(dirname(require.resolve('react-native-safe-area-context/package.json')), 'lib/module/index.js');
const vectorStub = '\0virtual:expo-vector-icons-stub';

function rnPaperWebPlugin(): Plugin {
  return {
    name: 'rn-paper-showcase-web',
    enforce: 'pre',
    resolveId(id) { return id.startsWith('@expo/vector-icons') ? vectorStub : null; },
    load(id) { return id === vectorStub ? 'export default null;' : null; },
    transform(code, id) {
      if (id.includes('react-native-paper') && id.includes('MaterialCommunityIcon')) {
        return code.replace("require('@expo/vector-icons/MaterialCommunityIcons')", '({ default: null })').replace("require('@react-native-vector-icons/material-design-icons')", '({ default: null })').replace("require('react-native-vector-icons/MaterialCommunityIcons')", '({ default: null })');
      }
      return null;
    },
  };
}

const extensions = ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.tsx', '.ts', '.jsx', '.js', '.json'];
export default defineConfig({
  root: showcaseRoot,
  base: './',
  plugins: [rnPaperWebPlugin(), react()],
  define: { __DEV__: false, global: 'globalThis' },
  resolve: { alias: { 'react-native': webEntry, 'react-native-paper': paperEntry, 'react-native-safe-area-context': safeAreaEntry }, extensions },
  optimizeDeps: { rolldownOptions: { plugins: [rnPaperWebPlugin()], resolve: { extensions } } },
  server: { port: 4302, fs: { allow: [resolve(libraryRoot, '../../..')] } },
  build: { outDir: resolve(libraryRoot, '../../../dist/showcase/rn-paper'), emptyOutDir: true },
});
