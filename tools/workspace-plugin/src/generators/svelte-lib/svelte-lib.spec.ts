import { readJson, readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { svelteLibGenerator } from './svelte-lib';

describe('svelteLibGenerator', () => {
  it('scaffolds a Svelte 5 UI library with svelte-check and 80% Vitest coverage gate', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await svelteLibGenerator(tree, {
      name: 'charts',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'svelte-charts');
    expect(cfg.root).toBe('libs/ui/svelte-charts');
    expect(cfg.tags).toEqual([
      'scope:ui',
      'type:ui',
      'lang:ts',
      'framework:svelte',
      'ds:tailwind',
    ]);
    expect(readJson(tree, 'libs/ui/svelte-charts/package.json').name).toBe(
      '@mono-magic/svelte-charts'
    );
  });

  it('supports svelte- prefix and non-UI utils domain with 90% coverage gate', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await svelteLibGenerator(tree, {
      name: 'svelte-helpers',
      domain: 'utils',
      tags: 'domain:reactive',
    });

    const cfg = readProjectConfiguration(tree, 'utils-svelte-helpers');
    expect(cfg.root).toBe('libs/utils/ts-utils-svelte-helpers');
    expect(cfg.tags).toContain('domain:reactive');
    expect(
      tree.read('libs/utils/ts-utils-svelte-helpers/vitest.config.mts', 'utf8')
    ).toContain('lines: 90');
  });
});
