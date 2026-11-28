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
export type { ExpoAppGeneratorSchema } from './generators/expo-app/schema';
export type { PyLibGeneratorSchema } from './generators/py-lib/schema';
export type { PyServiceGeneratorSchema } from './generators/py-service/schema';
export type { GoLibGeneratorSchema } from './generators/go-lib/schema';
export type { GoAppGeneratorSchema } from './generators/go-app/schema';
export type { RsLibGeneratorSchema } from './generators/rs-lib/schema';
export type { RsAppGeneratorSchema } from './generators/rs-app/schema';
export type { SvelteLibGeneratorSchema } from './generators/svelte-lib/schema';
export type { SvelteAppGeneratorSchema } from './generators/svelte-app/schema';
export type {
  AtomicTier,
  SvelteComponentGeneratorSchema,
} from './generators/svelte-component/schema';
export type { FlAppGeneratorSchema } from './generators/fl-app/schema';
export type { FlComponentGeneratorSchema } from './generators/fl-component/schema';
export type { ProtoLibGeneratorSchema } from './generators/proto-lib/schema';
export type {
  UiComponentGeneratorSchema,
  UiComponentTarget,
} from './generators/ui-component/schema';
