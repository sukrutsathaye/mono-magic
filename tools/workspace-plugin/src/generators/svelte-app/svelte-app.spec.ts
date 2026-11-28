import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { svelteAppGenerator } from './svelte-app';

describe('svelteAppGenerator', () => {
  it('scaffolds a Svelte 5 + Vite 8 + Tailwind v4 SPA', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await svelteAppGenerator(tree, {
      name: 'sandbox-svelte',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'sandbox-svelte');
    expect(cfg.root).toBe('apps/sandbox-svelte');
    expect(cfg.targets?.serve?.command).toContain('--port 4205');
    expect(tree.exists('apps/sandbox-svelte/src/App.svelte')).toBe(true);
  });

  it('supports custom port and extra tags', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await svelteAppGenerator(tree, {
      name: 'flow-studio-svelte',
      port: 4300,
      tags: 'domain:flow',
    });

    const cfg = readProjectConfiguration(tree, 'flow-studio-svelte');
    expect(cfg.targets?.serve?.command).toContain('--port 4300');
    expect(cfg.tags).toContain('domain:flow');
  });
});
