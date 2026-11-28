/**
 * Options accepted by the `@mono-magic/workspace-plugin:expo-app` generator.
 */
export interface ExpoAppGeneratorSchema {
  /** Target directory (e.g., `apps/sandbox-expo` or `sandbox-expo`). */
  readonly directory: string;
  /** Optional explicit Nx project name. */
  readonly name?: string;
  /** Optional human-readable display name in `app.json`. */
  readonly displayName?: string;
  /** Optional deep-linking URL scheme for `expo-router`. */
  readonly scheme?: string;
  /** Whether to scaffold `src/app/(tabs)/` file-based tab navigation (`default: true`). */
  readonly withTabs?: boolean;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Do not add dependencies to root `package.json`. */
  readonly skipPackageJson?: boolean;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}