import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDependencies } from './index';

describe('@mm/rs createDependencies', () => {
  it("scans Cargo.toml workspace crates cleanly", async () => {
    const workspaceRoot = resolve(__dirname, '../../../..');
    const empty = { projectFileMap: {}, nonProjectFiles: [] };
    const edges = await createDependencies(undefined, {
      workspaceRoot,
      projects: { 'rs-utils-pose-math': { root: 'libs/utils/rs-pose-math' } },
      nxJsonConfiguration: {},
      fileMap: empty,
      filesToProcess: empty,
      externalNodes: {},
    });
    expect(edges).toEqual([]);
  });
});
