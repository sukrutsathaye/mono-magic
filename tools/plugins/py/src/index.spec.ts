import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDependencies } from './index';

describe('@mm/py createDependencies', () => {
  it("infers Python uv workspace dependencies from pyproject.toml", async () => {
    const workspaceRoot = resolve(__dirname, '../../../..');
    const empty = { projectFileMap: {}, nonProjectFiles: [] };
    const edges = await createDependencies(undefined, {
      workspaceRoot,
      projects: {
        'py-utils-common': { root: 'libs/utils/py-common' },
        'py-reflective-nlp': { root: 'libs/data-access/py-reflective-nlp' },
      },
      nxJsonConfiguration: {},
      fileMap: empty,
      filesToProcess: empty,
      externalNodes: {},
    });
    expect(edges).toHaveLength(1);
  });
});
