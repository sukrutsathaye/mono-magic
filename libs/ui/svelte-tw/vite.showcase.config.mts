import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  root: resolve(import.meta.dirname, 'showcase'),
  base: './',
  plugins: [svelte(), tailwindcss()],
  cacheDir: resolve(import.meta.dirname, '../../../node_modules/.vite/svelte-tw-showcase'),
  server: { host: '0.0.0.0', port: 4300, fs: { allow: [resolve(import.meta.dirname, '../../..')] } },
  build: {
    outDir: resolve(import.meta.dirname, '../../../dist/libs/ui/svelte-tw/showcase'),
    emptyOutDir: true,
  },
});
