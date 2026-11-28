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
export { expoAppGenerator } from './generators/expo-app/expo-app';
export type { ExpoAppGeneratorSchema } from './generators/expo-app/schema';
