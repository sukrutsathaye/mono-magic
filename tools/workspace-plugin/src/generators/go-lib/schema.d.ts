/**
 * Options accepted by `@mono-magic/workspace-plugin:go-lib`.
 */
export interface GoLibGeneratorSchema {
  /** Go library name (e.g., `cache` or `go-cache`). */
  readonly name: string;
  /** Target domain under `libs/` (`default: 'utils'`). */
  readonly domain?: 'utils' | 'data-access' | 'features';
  /** Optional module summary. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}