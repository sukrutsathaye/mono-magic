import { joinPathFragments } from '@nx/devkit';

/**
 * Supported architectural library domains in `libs/`.
 */
export type LibraryDomain = 'ui' | 'utils' | 'data-access' | 'features';

/**
 * Supported project scope tags enforced by `@nx/enforce-module-boundaries`.
 */
export type ProjectScope = LibraryDomain | 'app';

/**
 * Supported canonical project `type:*` tags.
 */
export type ProjectTypeTag =
  | 'interfaces'
  | 'util'
  | 'data-access'
  | 'feature'
  | 'ui'
  | 'app';

/**
 * Supported canonical language `lang:*` tags.
 */
export type ProjectLanguageTag =
  | 'ts'
  | 'py'
  | 'java'
  | 'dart'
  | 'proto'
  | 'rust'
  | 'go';

/**
 * Options for building canonical Nx project tags and directory paths.
 */
export interface CanonicalTagOptions {
  /** Architectural scope (`ui`, `utils`, `data-access`, `features`, or `app`). */
  readonly scope: ProjectScope;
  /** Explicit project type tag override; defaults to domain-appropriate tag. */
  readonly type?: ProjectTypeTag;
  /** Primary implementation language tag. */
  readonly lang: ProjectLanguageTag;
  /** Additional comma-separated or array tags (e.g., `framework:vue`, `provider:firebase`). */
  readonly extraTags?: ReadonlyArray<string> | string;
}

const DEFAULT_TYPE_BY_SCOPE: Readonly<Record<ProjectScope, ProjectTypeTag>> = {
  ui: 'ui',
  utils: 'util',
  'data-access': 'data-access',
  features: 'feature',
  app: 'app',
};

const LANG_PREFIX_MAP: Readonly<Record<ProjectLanguageTag, string>> = {
  ts: 'ts',
  py: 'py',
  java: 'java',
  dart: 'dart',
  proto: 'proto',
  rust: 'rs',
  go: 'go',
};

/**
 * Normalizes a project slug to lowercase kebab-case without leading language prefixes.
 *
 * @param rawName - User-supplied library or application name.
 * @param lang - Target project language whose prefix should not be duplicated.
 * @returns Normalized kebab-case slug.
 *
 * @example
 * ```ts
 * normalizeProjectSlug('py-telemetry', 'py'); // 'telemetry'
 * ```
 */
export function normalizeProjectSlug(
  rawName: string,
  lang?: ProjectLanguageTag
): string {
  const kebab = rawName
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|(?<!-)-+$/g, '')
    .toLowerCase();

  if (!kebab) {
    throw new Error('Project name must contain at least one alphanumeric character.');
  }

  if (lang) {
    const prefix = `${LANG_PREFIX_MAP[lang]}-`;
    if (kebab.startsWith(prefix) && kebab.length > prefix.length) {
      return kebab.slice(prefix.length);
    }
  }
  return kebab;
}

/**
 * Computes the canonical `libs/<domain>/<lang>-<name>` directory path for a non-UI library.
 *
 * @param domain - Target domain under `libs/` (`utils`, `data-access`, `features`, or `ui`).
 * @param lang - Target language tag.
 * @param name - Raw library name.
 * @returns Relative workspace path under `libs/`.
 */
export function resolveLibraryDirectory(
  domain: LibraryDomain,
  lang: ProjectLanguageTag,
  name: string
): string {
  const slug = normalizeProjectSlug(name, domain === 'ui' ? undefined : lang);
  if (domain === 'ui') {
    return joinPathFragments('libs', 'ui', slug);
  }
  const prefix = LANG_PREFIX_MAP[lang];
  return joinPathFragments('libs', domain, `${prefix}-${slug}`);
}

/**
 * Builds deduplicated canonical Nx tags (`scope:*`, `type:*`, `lang:*`, plus optional extras).
 *
 * @param options - Scope, optional type override, language, and extra tags.
 * @returns Immutable array of canonical Nx tag strings.
 */
export function buildCanonicalTags(
  options: CanonicalTagOptions
): ReadonlyArray<string> {
  const resolvedType = options.type ?? DEFAULT_TYPE_BY_SCOPE[options.scope];
  const base = [
    `scope:${options.scope}`,
    `type:${resolvedType}`,
    `lang:${options.lang}`,
  ];
  const extras =
    typeof options.extraTags === 'string'
      ? options.extraTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : (options.extraTags ?? []).map((t) => t.trim()).filter(Boolean);

  return [...new Set([...base, ...extras])];
}
