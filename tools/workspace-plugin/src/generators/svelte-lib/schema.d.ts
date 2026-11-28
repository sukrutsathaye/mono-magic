/**
 * Options accepted by `@mono-magic/workspace-plugin:svelte-lib`.
 */
export interface SvelteLibGeneratorSchema {
  /** Library name (e.g., `svelte-charts` or `charts`). */
  readonly name: string;
  /** Target domain under `libs/` (`default: 'ui'`). */
  readonly domain?: 'ui' | 'features' | 'utils';
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}