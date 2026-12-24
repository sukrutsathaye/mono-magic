import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const libraryRoot = resolve(import.meta.dirname, '..');
const showcaseRoot = resolve(libraryRoot, 'showcase');

export default defineConfig({
  root: showcaseRoot,
  base: './',
  plugins: [react()],
  server: {
    port: 4301,
    fs: { allow: [resolve(libraryRoot, '../../..')] },
  },
  build: {
    outDir: resolve(libraryRoot, '../../../dist/showcase/react-mui'),
    emptyOutDir: true,
    rollupOptions: { input: resolve(showcaseRoot, 'index.html') },
  },
});
