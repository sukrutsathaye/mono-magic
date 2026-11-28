/**
 * `@mono-magic/workspace-plugin` — First-party Nx generators and project-graph utilities
 * enforcing mono-magic's 4-domain architecture, canonical Nx tags, and polyglot standards.
 */
export {
  buildCanonicalTags,
  normalizeProjectSlug,
  resolveLibraryDirectory,
  type CanonicalTagOptions,
  type LibraryDomain,
  type ProjectLanguageTag,
  type ProjectScope,
  type ProjectTypeTag,
} from './lib/tags';
export {
  upsertCargoWorkspaceMember,
  upsertGoWorkMember,
} from './lib/workspace-manifests';
export {
  createDependencies,
  inferPolyglotDependencies,
  type WorkspaceFileReader,
} from './graph/polyglot-dependencies';
export { expoAppGenerator } from './generators/expo-app/expo-app';
export type { ExpoAppGeneratorSchema } from './generators/expo-app/schema';
export { pyLibGenerator } from './generators/py-lib/py-lib';
export type { PyLibGeneratorSchema } from './generators/py-lib/schema';
export { pyServiceGenerator } from './generators/py-service/py-service';
export type { PyServiceGeneratorSchema } from './generators/py-service/schema';
export { goLibGenerator } from './generators/go-lib/go-lib';
export type { GoLibGeneratorSchema } from './generators/go-lib/schema';
export { goAppGenerator } from './generators/go-app/go-app';
export type { GoAppGeneratorSchema } from './generators/go-app/schema';
export { rsLibGenerator } from './generators/rs-lib/rs-lib';
export type { RsLibGeneratorSchema } from './generators/rs-lib/schema';
export { rsAppGenerator } from './generators/rs-app/rs-app';
export type { RsAppGeneratorSchema } from './generators/rs-app/schema';
