import { collectLanguageDependenciesFromDisk } from '@mm/devkit';
import type { CreateDependencies } from '@nx/devkit';

/** Nx project-graph hook inferring Python `pyproject.toml` dependencies. */
export const createDependencies: CreateDependencies = (_opts, ctx) =>
  collectLanguageDependenciesFromDisk(ctx, 'py');

export { pyLibGenerator, libGenerator } from './generators/lib/lib';
export type { PyLibGeneratorSchema } from './generators/lib/schema';
export { pyServiceGenerator, appGenerator } from './generators/app/app';
export type { PyServiceGeneratorSchema } from './generators/app/schema';
