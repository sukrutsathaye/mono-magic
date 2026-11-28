/**
 * Supported Atomic Design component tiers.
 */
export type AtomicTier = 'atoms' | 'molecules' | 'organisms' | 'templates';

/**
 * Options accepted by `@mono-magic/workspace-plugin:svelte-component`.
 */
export interface SvelteComponentGeneratorSchema {
  /** Component name (e.g., `navbar` or `showcase-catalog`). */
  readonly name: string;
  /** Atomic Design tier (`default: 'atoms'`). */
  readonly tier?: AtomicTier;
  /** Target Svelte UI library name (`default: 'svelte-tw'`). */
  readonly project?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}