/**
 * `@mm/devkit` — Shared canonical Nx tag, domain directory, workspace manifest,
 * and polyglot dependency graph utilities for all `@mm/*` workspace plugins.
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
  collectLanguageDependenciesFromDisk,
  inferPolyglotDependencies,
  type PolyglotGraphLanguage,
  type WorkspaceFileReader,
} from './lib/polyglot-dependencies';
