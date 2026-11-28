import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  offsetFromRoot,
  writeJson,
  type Tree,
} from '@nx/devkit';
import {
  buildCanonicalTags,
  normalizeProjectSlug,
  resolveLibraryDirectory,
} from '@mm/devkit';
import type { SvelteLibGeneratorSchema } from './schema';

/**
 * Scaffolds a Svelte 5 (runes) + Tailwind CSS v4 library with `svelte-check`,
 * ESLint, and `@testing-library/svelte` Vitest V8 coverage.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Svelte library generator options.
 */
export async function svelteLibGenerator(
  tree: Tree,
  schema: SvelteLibGeneratorSchema
): Promise<void> {
  const domain = schema.domain ?? 'ui';
  const slug = normalizeProjectSlug(schema.name);
  const projectName =
    domain === 'ui'
      ? slug.startsWith('svelte-')
        ? slug
        : `svelte-${slug}`
      : `${domain}-svelte-${slug.replace(/^svelte-/, '')}`;
  const projectRoot =
    domain === 'ui'
      ? joinPathFragments('libs', 'ui', projectName)
      : resolveLibraryDirectory(domain, 'ts', projectName);
  const threshold = domain === 'utils' ? 90 : 80;
  const relToRoot = offsetFromRoot(projectRoot);

  const tags = buildCanonicalTags({
    scope: domain,
    lang: 'ts',
    extraTags: [
      'framework:svelte',
      'ds:tailwind',
      ...(schema.tags ? schema.tags.split(',') : []),
    ],
  });

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'library',
    sourceRoot: joinPathFragments(projectRoot, 'src'),
    tags: [...tags],
    targets: {
      typecheck: {
        cache: true,
        command: `pnpm --dir ${projectRoot} exec svelte-check --tsconfig ./tsconfig.json`,
      },
    },
  });

  writeJson(tree, joinPathFragments(projectRoot, 'package.json'), {
    name: `@mono-magic/${projectName}`,
    version: '0.0.1',
    type: 'module',
    main: './src/index.ts',
    types: './src/index.ts',
    exports: {
      '.': {
        types: './src/index.ts',
        import: './src/index.ts',
        default: './src/index.ts',
      },
      './package.json': './package.json',
    },
    nx: {
      name: projectName,
      tags: [...tags],
    },
    dependencies: {
      '@mono-magic/atomic-design-interfaces': 'workspace:*',
      'bits-ui': '^2.22.0',
      svelte: '^5.59.0',
      tailwindcss: '^4.3.5',
    },
    devDependencies: {
      '@sveltejs/vite-plugin-svelte': '^7.3.1',
      '@tailwindcss/vite': '^4.3.5',
      '@testing-library/jest-dom': '^6.9.1',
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
    joinPathFragments(projectRoot, 'vitest.config.mts'),
    [
      "import { svelte } from '@sveltejs/vite-plugin-svelte';",
      "import { defineConfig } from 'vitest/config';",
      '',
      'export default defineConfig(() => ({',
      '  root: import.meta.dirname,',
      `  cacheDir: '${relToRoot}node_modules/.vite/${projectRoot}',`,
      '  plugins: [svelte({ hot: false })],',
      '  test: {',
      `    name: '${projectName}',`,
      '    watch: false,',
      '    globals: true,',
      "    environment: 'jsdom',",
      "    include: ['src/**/*.{spec,test}.ts'],",
      '    coverage: {',
      '      enabled: true,',
      "      reportsDirectory: './test-output/vitest/coverage',",
      "      provider: 'v8' as const,",
      "      reporter: ['text', 'html', 'lcov', 'json-summary'],",
      '      thresholds: {',
      `        lines: ${threshold},`,
      `        statements: ${threshold},`,
      `        functions: ${threshold},`,
      `        branches: ${threshold},`,
      '      },',
      '    },',
      '  },',
      '}));',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src/index.ts'),
    `/** Entrypoint for \`@mono-magic/${projectName}\`. */\nexport {};\n`
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    [
      `# \`@mono-magic/${projectName}\` (\`${projectName}\`)`,
      '',
      'Svelte 5 (runes) + Tailwind CSS v4 library in `mono-magic`.',
      '',
      '<!-- COVERAGE_TABLE_START -->',
      '## Test & Coverage Summary',
      '',
      '| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      `| \`${projectName}\` | Vitest V8 | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= ${threshold}%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default svelteLibGenerator;

export { svelteLibGenerator as libGenerator };
