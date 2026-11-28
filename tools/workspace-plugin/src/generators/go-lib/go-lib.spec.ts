import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { goLibGenerator } from './go-lib';

describe('goLibGenerator', () => {
  it('scaffolds a Go utils module, creates go.work, and configures race + gofmt targets', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await goLibGenerator(tree, {
      name: 'go-cache',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'go-utils-cache');
    expect(cfg.root).toBe('libs/utils/go-cache');
    expect(cfg.tags).toEqual(['scope:utils', 'type:util', 'lang:go']);
    expect(cfg.targets?.lint?.options?.command).toContain('gofmt -l .');
    expect(cfg.targets?.test?.options?.command).toContain('-race -cover');

    expect(tree.read('go.work', 'utf8')).toContain('./libs/utils/go-cache');
    expect(tree.read('libs/utils/go-cache/cache.go', 'utf8')).toContain(
      'func CacheValidate(ctx context.Context'
    );
  });

  it('merges into existing go.work (including single-line use) and supports data-access domain', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write('go.work', 'go 1.24.3\nuse ./libs/utils/go-core\n');

    await goLibGenerator(tree, {
      name: 'mqtt-client',
      domain: 'data-access',
      description: 'Go MQTT adapter.',
      tags: 'provider:mqtt',
    });

    const goWork = tree.read('go.work', 'utf8') ?? '';
    expect(goWork).toContain('./libs/utils/go-core');
    expect(goWork).toContain('./libs/data-access/go-mqtt-client');
    expect(
      readProjectConfiguration(tree, 'go-data-access-mqtt-client').tags
    ).toContain('provider:mqtt');
  });
});
