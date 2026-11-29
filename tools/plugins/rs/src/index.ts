import { collectLanguageDependenciesFromDisk } from '@mm/devkit';
import type { CreateDependencies } from '@nx/devkit';

/** Nx project-graph hook inferring Rust `Cargo.toml` crate dependencies. */
export const createDependencies: CreateDependencies = (_opts, ctx) =>
  collectLanguageDependenciesFromDisk(ctx, 'rust');

export { rsLibGenerator, libGenerator } from './generators/lib/lib';
export type { RsLibGeneratorSchema } from './generators/lib/schema';
export { rsAppGenerator, appGenerator } from './generators/app/app';
export type { RsAppGeneratorSchema } from './generators/app/schema';
