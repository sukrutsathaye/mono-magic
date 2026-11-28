import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { protoLibGenerator } from './proto-lib';

describe('protoLibGenerator', () => {
  it('scaffolds a Buf v2 Protobuf module with lint, breaking, and generate targets', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await protoLibGenerator(tree, {
      name: 'proto-telemetry',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'proto-telemetry');
    expect(cfg.root).toBe('libs/data-access/proto-telemetry');
    expect(cfg.tags).toEqual([
      'scope:data-access',
      'type:interfaces',
      'lang:proto',
    ]);
    expect(
      tree.exists(
        'libs/data-access/proto-telemetry/proto/monomagic/telemetry/v1/telemetry.proto'
      )
    ).toBe(true);
  });

  it('supports ui domain and extra tags', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await protoLibGenerator(tree, {
      name: 'tokens',
      domain: 'ui',
      tags: 'domain:tokens',
    });

    const cfg = readProjectConfiguration(tree, 'proto-tokens');
    expect(cfg.root).toBe('libs/ui/proto-tokens');
    expect(cfg.tags).toContain('domain:tokens');
  });
});
