import { DependencyType, type ProjectConfiguration } from '@nx/devkit';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createDependencies,
  inferPolyglotDependencies,
} from './polyglot-dependencies';

describe('inferPolyglotDependencies', () => {
  it('infers static dependencies across Python (uv), Go (go.mod), and Rust (Cargo.toml)', () => {
    const projects: Record<string, ProjectConfiguration> = {
      root: { root: '.' },
      'py-utils-common': {
        name: 'py-utils-common',
        root: 'libs/utils/py-common',
      },
      'py-reflective-nlp': {
        name: 'py-reflective-nlp',
        root: 'libs/data-access/py-reflective-nlp',
      },
      'go-utils-core': {
        name: 'go-utils-core',
        root: 'libs/utils/go-core',
      },
      'api-go-hub': {
        name: 'api-go-hub',
        root: 'apps/api-go-hub',
      },
      'rs-utils-pose-math': {
        name: 'rs-utils-pose-math',
        root: 'libs/utils/rs-pose-math',
      },
      'api-rs-coach': {
        name: 'api-rs-coach',
        root: 'apps/api-rs-coach',
      },
    };

    const files: Record<string, string> = {
      'libs/utils/py-common/pyproject.toml':
        '[project]\nname = "py-utils-common"\ndependencies = []\n',
      'libs/data-access/py-reflective-nlp/pyproject.toml':
        '[project]\nname = "py-reflective-nlp"\ndependencies = ["py-utils-common"]\n[tool.uv.sources]\npy-utils-common = { workspace = true }\n',
      'libs/utils/go-core/go.mod': 'module monomagic/go-core\n\ngo 1.24.3\n',
      'apps/api-go-hub/go.mod':
        'module monomagic/api-go-hub\n\ngo 1.24.3\n\nrequire monomagic/go-core v0.0.0\n',
      'libs/utils/rs-pose-math/Cargo.toml':
        '[package]\nname = "rs-pose-math"\nversion = "0.1.0"\n',
      'apps/api-rs-coach/Cargo.toml':
        '[package]\nname = "api-rs-coach"\nversion = "0.1.0"\n\n[dependencies]\nrs-pose-math = { path = "../../libs/utils/rs-pose-math" }\n',
    };

    const edges = inferPolyglotDependencies(
      projects,
      (relPath) => files[relPath] ?? null
    );

    expect(edges).toEqual([
      {
        source: 'py-reflective-nlp',
        target: 'py-utils-common',
        type: DependencyType.static,
        sourceFile: 'libs/data-access/py-reflective-nlp/pyproject.toml',
      },
      {
        source: 'api-go-hub',
        target: 'go-utils-core',
        type: DependencyType.static,
        sourceFile: 'apps/api-go-hub/go.mod',
      },
      {
        source: 'api-rs-coach',
        target: 'rs-utils-pose-math',
        type: DependencyType.static,
        sourceFile: 'apps/api-rs-coach/Cargo.toml',
      },
    ]);
  });

  it('discovers real Python dependencies in the live mono-magic workspace via createDependencies', async () => {
    const workspaceRoot = resolve(__dirname, '../../../..');
    const emptyFileMap = { projectFileMap: {}, nonProjectFiles: [] };
    const edges = await createDependencies(undefined, {
      workspaceRoot,
      projects: {
        'py-utils-common': { root: 'libs/utils/py-common' },
        'py-utils-nlp': { root: 'libs/utils/py-nlp' },
        'py-data-access-interfaces': { root: 'libs/data-access/py-interfaces' },
        'py-reflective-nlp': { root: 'libs/data-access/py-reflective-nlp' },
      },
      nxJsonConfiguration: {},
      fileMap: emptyFileMap,
      filesToProcess: emptyFileMap,
      externalNodes: {},
    });

    expect(edges).toHaveLength(3);
    expect(edges.map((e) => e.target).sort()).toEqual([
      'py-data-access-interfaces',
      'py-utils-common',
      'py-utils-nlp',
    ]);
  });
});
