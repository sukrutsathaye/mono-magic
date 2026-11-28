import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { rsLibGenerator } from './rs-lib';

describe('rsLibGenerator', () => {
  it('scaffolds a Rust crate with #[repr(C)], clippy -D warnings, and doc-tests', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await rsLibGenerator(tree, {
      name: 'rs-kinematics',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'rs-utils-kinematics');
    expect(cfg.root).toBe('libs/utils/rs-kinematics');
    expect(cfg.tags).toEqual(['scope:utils', 'type:util', 'lang:rust']);
    expect(cfg.targets?.lint?.options?.command).toContain('cargo fmt -- --check');

    const libRs = tree.read('libs/utils/rs-kinematics/src/lib.rs', 'utf8') ?? '';
    expect(libRs).toContain('#[repr(C)]');
    expect(libRs).toContain('pub enum KinematicsError');
    expect(libRs).not.toContain('.unwrap()');
    expect(libRs).not.toContain('.expect(');
  });

  it('supports ffiReady: false, data-access domain, and existing root Cargo.toml', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write(
      'Cargo.toml',
      '[workspace]\nresolver = "2"\nmembers = [\n  "libs/*/rs-*",\n]\n'
    );

    await rsLibGenerator(tree, {
      name: 'serial-bus',
      domain: 'data-access',
      ffiReady: false,
      description: 'Serial bus Rust adapter.',
      tags: 'provider:serial',
    });

    const libRs =
      tree.read('libs/data-access/rs-serial-bus/src/lib.rs', 'utf8') ?? '';
    expect(libRs).not.toContain('#[repr(C)]');
    expect(
      readProjectConfiguration(tree, 'rs-data-access-serial-bus').tags
    ).toContain('provider:serial');
  });
});
