/**
 * Options accepted by `@mono-magic/workspace-plugin:svelte-app`.
 */
export interface SvelteAppGeneratorSchema {
  /** Application name (e.g., `sandbox-svelte`). */
  readonly name: string;
  /** Dev server port (`default: 4205`). */
  readonly port?: number;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}