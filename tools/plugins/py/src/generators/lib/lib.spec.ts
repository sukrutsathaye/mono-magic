import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { pyLibGenerator } from './lib';

describe('pyLibGenerator', () => {
  it('scaffolds a Python utils library with 90% pytest-cov gate and creates root pyproject.toml if absent', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await pyLibGenerator(tree, {
      name: 'py-telemetry',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'py-utils-telemetry');
    expect(cfg.root).toBe('libs/utils/py-telemetry');
    expect(cfg.tags).toEqual(['scope:utils', 'type:util', 'lang:py']);
    expect(cfg.targets?.test?.command).toContain('--cov-fail-under=90');

    expect(
      tree.exists('libs/utils/py-telemetry/src/py_utils_telemetry/py.typed')
    ).toBe(true);
    expect(
      tree.read(
        'libs/utils/py-telemetry/src/py_utils_telemetry/__init__.py',
        'utf8'
      )
    ).toContain('from __future__ import annotations');
    expect(tree.read('pyproject.toml', 'utf8')).toContain('libs/*/py-*');

    const pyproject = tree.read('libs/utils/py-telemetry/pyproject.toml', 'utf8');
    expect(pyproject).toContain('"SIM", "RUF", "D"]');
    expect(pyproject).toContain('convention = "google"');
  });

  it('scaffolds a data-access interfaces library with 80% coverage gate and preserves existing root pyproject.toml', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write('pyproject.toml', '[project]\nname = "root"\n');

    await pyLibGenerator(tree, {
      name: 'vector-store',
      domain: 'data-access',
      type: 'interfaces',
      description: 'Vector store Python contracts.',
      tags: 'provider:qdrant',
    });

    const cfg = readProjectConfiguration(tree, 'py-data-access-vector-store');
    expect(cfg.tags).toEqual([
      'scope:data-access',
      'type:interfaces',
      'lang:py',
      'provider:qdrant',
    ]);
    expect(cfg.targets?.test?.command).toContain('--cov-fail-under=80');
    expect(tree.read('pyproject.toml', 'utf8')).toContain(
      'Registered by @mm/py:lib'
    );

    // Second invocation when libs/*/py-* already exists in root pyproject.toml
    tree.write(
      'pyproject.toml',
      '[tool.uv.workspace]\nmembers = ["libs/*/py-*"]\n'
    );
    await pyLibGenerator(tree, {
      name: 'agent-state',
      domain: 'features',
      skipFormat: true,
    });
    expect(readProjectConfiguration(tree, 'py-features-agent-state').root).toBe(
      'libs/features/py-agent-state'
    );
  });
});
