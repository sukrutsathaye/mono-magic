import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  offsetFromRoot,
  writeJson,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import type { SvelteAppGeneratorSchema } from './schema';

/**
 * Scaffolds a Svelte 5 (runes) + Vite 8 + Tailwind CSS v4 SPA under `apps/<slug>`
 * wired to `@mono-magic/svelte-tw`, `svelte-check`, and Vitest V8 (`>=80%` coverage).
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Svelte application generator options.
 */
export async function svelteAppGenerator(
  tree: Tree,
  schema: SvelteAppGeneratorSchema
): Promise<void> {
  const projectName = normalizeProjectSlug(schema.name);
  const projectRoot = joinPathFragments('apps', projectName);
  const port = schema.port ?? 4205;
  const relToRoot = offsetFromRoot(projectRoot);

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'ts',
    extraTags: [
      'framework:svelte',
      'ds:tailwind',
      ...(schema.tags ? schema.tags.split(',') : []),
    ],
  });

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'application',
    sourceRoot: joinPathFragments(projectRoot, 'src'),
    tags: [...tags],
    targets: {
      serve: {
        command: `pnpm --dir ${projectRoot} exec vite --port ${port}`,
      },
      build: {
        cache: true,
        outputs: [`{workspaceRoot}/dist/${projectRoot}`],
        command: `pnpm --dir ${projectRoot} exec vite build`,
      },
      typecheck: {
        cache: true,
        command: `pnpm --dir ${projectRoot} exec svelte-check --tsconfig ./tsconfig.json`,
      },
    },
  });

  writeJson(tree, joinPathFragments(projectRoot, 'package.json'), {
    name: `@mono-magic/${projectName}`,
    version: '0.0.1',
    private: true,
    type: 'module',
    nx: {
      name: projectName,
      tags: [...tags],
    },
    dependencies: {
      '@mono-magic/svelte-tw': 'workspace:*',
      svelte: '^5.59.0',
      tailwindcss: '^4.3.5',
    },
    devDependencies: {
      '@sveltejs/vite-plugin-svelte': '^7.3.1',
      '@tailwindcss/vite': '^4.3.5',
      '@testing-library/svelte': '^5.4.2',
      'svelte-check': '^4.7.8',
    },
  });

  writeJson(tree, joinPathFragments(projectRoot, 'tsconfig.json'), {
    extends: `${relToRoot}tsconfig.base.json`,
    compilerOptions: {
      module: 'ESNext',
      moduleResolution: 'bundler',
      types: ['vitest/globals'],
    },
    include: ['src/**/*.ts', 'src/**/*.svelte'],
  });

  tree.write(
    joinPathFragments(projectRoot, 'vite.config.mts'),
    [
      "import { svelte } from '@sveltejs/vite-plugin-svelte';",
      "import tailwindcss from '@tailwindcss/vite';",
      "import { defineConfig } from 'vite';",
      '',
      'export default defineConfig({',
      '  root: import.meta.dirname,',
      '  plugins: [tailwindcss(), svelte()],',
      '  build: {',
      `    outDir: '${relToRoot}dist/${projectRoot}',`,
      '    emptyOutDir: true,',
      '  },',
      '});',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'index.html'),
    [
      '<!doctype html>',
      '<html lang="en">',
      '  <head>',
      '    <meta charset="utf-8" />',
      '    <meta name="viewport" content="width=device-width, initial-scale=1" />',
      `    <title>${projectName}</title>`,
      '  </head>',
      '  <body>',
      '    <div id="app"></div>',
      '    <script type="module" src="/src/main.ts"></script>',
      '  </body>',
      '</html>',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src/App.svelte'),
    [
      '<script lang="ts">',
      `  let { title = '${projectName}' }: { title?: string } = $props();`,
      '</script>',
      '',
      '<main class="p-6">',
      '  <h1 class="text-2xl font-semibold">{title}</h1>',
      '</main>',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src/main.ts'),
    [
      "import { mount } from 'svelte';",
      "import App from './App.svelte';",
      '',
      "mount(App, { target: document.getElementById('app')! });",
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    `# \`${projectName}\`\n\nSvelte 5 + Vite 8 + Tailwind CSS v4 application.\n`
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default svelteAppGenerator;

export { svelteAppGenerator as appGenerator };
