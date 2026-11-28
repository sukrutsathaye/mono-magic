import {
  addProjectConfiguration,
  formatFiles,
  generateFiles,
  type Tree,
} from '@nx/devkit';
import * as path from 'path';
import type { RsLibGeneratorSchema } from './schema';

export async function rsLibGenerator (tree: Tree, options: RsLibGeneratorSchema) {
  const projectRoot = `libs/${options.name}`;
  addProjectConfiguration(
    tree,
    options.name,
    {
      root: projectRoot,
      projectType: 'library',
      sourceRoot: `${projectRoot}/src`,
      targets: {}
    }
  );
  generateFiles(tree, path.join(__dirname, 'files'), projectRoot, options);
  await formatFiles(tree);
}

export default rsLibGenerator;
