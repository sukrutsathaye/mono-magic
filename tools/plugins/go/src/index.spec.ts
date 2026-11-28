import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDependencies } from './index';

describe('@mm/go createDependencies', () => {
  it("scans go.mod workspace projects cleanly", async () => {
    const workspaceRoot = resolve(__dirname, '../../../..');
    const empty = { projectFileMap: {}, nonProjectFiles: [] };
    const edges = await createDependencies(undefined, {
      workspaceRoot,
      projects: { 'go-utils-core': { root: 'libs/utils/go-core' } },
      nxJsonConfiguration: {},
      fileMap: empty,
      filesToProcess: empty,
      externalNodes: {},
    });
    expect(edges).toEqual([]);
  });
});
