import { collectLanguageDependenciesFromDisk } from '@mm/devkit';
import type { CreateDependencies } from '@nx/devkit';

/** Nx project-graph hook inferring Go `go.mod` dependencies. */
export const createDependencies: CreateDependencies = (_opts, ctx) =>
  collectLanguageDependenciesFromDisk(ctx, 'go');

export { goLibGenerator, libGenerator } from './generators/lib/lib';
export type { GoLibGeneratorSchema } from './generators/lib/schema';
export { goAppGenerator, appGenerator } from './generators/app/app';
export type { GoAppGeneratorSchema } from './generators/app/schema';
