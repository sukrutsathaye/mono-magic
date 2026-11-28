/**
 * `@mm/devkit` — Shared canonical Nx tag, domain directory, and workspace manifest
 * utilities for all `@mm/*` polyglot workspace plugins.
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
