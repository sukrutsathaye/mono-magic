import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { goAppGenerator } from './go-app';

describe('goAppGenerator', () => {
  it('scaffolds a Go HTTP service and registers it in go.work', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await goAppGenerator(tree, {
      name: 'realtime-hub',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'api-go-realtime-hub');
    expect(cfg.root).toBe('apps/api-go-realtime-hub');
    expect(cfg.targets?.serve?.options?.command).toContain('PORT=8080');
    expect(tree.read('go.work', 'utf8')).toContain('./apps/api-go-realtime-hub');
    expect(
      tree.exists('apps/api-go-realtime-hub/cmd/server/main.go')
    ).toBe(true);
  });

  it('supports existing go.work, api-go- prefix, custom port, description, and tags', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write('go.work', 'go 1.24.3\n\nuse (\n\t./libs/utils/go-core\n)\n');

    await goAppGenerator(tree, {
      name: 'api-go-ev-router',
      port: 9090,
      description: 'EV routing worker.',
      tags: 'domain:routing',
    });

    const cfg = readProjectConfiguration(tree, 'api-go-ev-router');
    expect(cfg.targets?.serve?.options?.command).toContain('PORT=9090');
    expect(cfg.tags).toContain('domain:routing');
  });
});
