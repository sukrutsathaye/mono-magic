import { readJson, readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { flAppGenerator } from './app';

describe('flAppGenerator', () => {
  it('scaffolds a Flutter Material 3 app wired to fl-mat and updates pnpm-workspace.yaml exclusion', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write('pnpm-workspace.yaml', 'packages:\n  - "apps/*"\n  - "!libs/ui/fl-mat"\n');

    await flAppGenerator(tree, {
      name: 'sandbox-fl',
      tags: 'domain:sandbox',
    });

    const cfg = readProjectConfiguration(tree, 'sandbox-fl');
    expect(cfg.root).toBe('apps/sandbox-fl');
    expect(cfg.tags).toContain('framework:flutter');
    expect(cfg.tags).toContain('domain:sandbox');
    expect(
      readJson(tree, 'apps/sandbox-fl/project.json').implicitDependencies
    ).toEqual(['fl-mat']);
    expect(tree.read('pnpm-workspace.yaml', 'utf8')).toContain(
      '"!apps/sandbox-fl"'
    );
    expect(tree.exists('apps/sandbox-fl/lib/main.dart')).toBe(true);
  });

  it('works cleanly when pnpm-workspace.yaml is absent and skipFormat is true', async () => {
    const tree = createTreeWithEmptyWorkspace();
    await flAppGenerator(tree, {
      name: 'dart-mobile',
      skipFormat: true,
    });
    expect(readProjectConfiguration(tree, 'mobile').root).toBe('apps/mobile');
  });

  it('does not duplicate the pnpm exclusion when the generator runs against an already excluded app', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('pnpm-workspace.yaml', 'packages:\n  - "!apps/pre-fl"\n');
    await flAppGenerator(tree, { name: 'pre-fl', skipFormat: true });
    const yaml = tree.read('pnpm-workspace.yaml', 'utf8') ?? '';
    expect(yaml.match(/!apps\/pre-fl/g)).toHaveLength(1);
  });
});
