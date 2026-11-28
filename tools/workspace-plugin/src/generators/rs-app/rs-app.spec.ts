import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { upsertCargoWorkspaceMember } from '../../lib/workspace-manifests';
import { rsAppGenerator } from './rs-app';

describe('rsAppGenerator', () => {
  it('scaffolds a Rust binary crate and appends apps/api-rs-* to root Cargo.toml members', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write(
      'Cargo.toml',
      '[workspace]\nresolver = "2"\nmembers = [\n  "libs/*/rs-*",\n]\n'
    );

    await rsAppGenerator(tree, {
      name: 'lidar-worker',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'api-rs-lidar-worker');
    expect(cfg.root).toBe('apps/api-rs-lidar-worker');
    expect(tree.read('Cargo.toml', 'utf8')).toContain('"apps/api-rs-lidar-worker"');
    expect(tree.exists('apps/api-rs-lidar-worker/src/main.rs')).toBe(true);
    expect(tree.exists('apps/api-rs-lidar-worker/src/lib.rs')).toBe(true);

    // Idempotent when member already exists
    const cargoBefore = tree.read('Cargo.toml', 'utf8');
    expect(
      upsertCargoWorkspaceMember(cargoBefore, 'apps/api-rs-lidar-worker')
    ).toBe(cargoBefore);
  });

  it('creates root Cargo.toml when absent and supports api-rs- prefix, description, and tags', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await rsAppGenerator(tree, {
      name: 'api-rs-sensor-daemon',
      description: 'Sensor daemon.',
      tags: 'domain:iot',
    });

    expect(tree.read('Cargo.toml', 'utf8')).toContain(
      '"apps/api-rs-sensor-daemon"'
    );
    expect(
      readProjectConfiguration(tree, 'api-rs-sensor-daemon').tags
    ).toContain('domain:iot');
  });
});
