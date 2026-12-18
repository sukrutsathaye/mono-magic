import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import vuetify from 'vite-plugin-vuetify';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [vue(), vuetify({ autoImport: true })],
  // Story render functions use `template` strings, which need Vue's runtime compiler.
  resolve: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
  server: {
    host: '0.0.0.0',
    port: 4305,
    strictPort: true,
    fs: {
      allow: [fileURLToPath(new URL('../../../..', import.meta.url))],
    },
  },
  build: {
    outDir: '../../../../dist/showcase/vue-vuetify',
    emptyOutDir: true,
  },
});
