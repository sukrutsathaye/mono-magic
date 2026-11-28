import type { AtomicTier } from '../svelte-component/schema';

/**
 * Supported target libraries for `@mono-magic/workspace-plugin:ui-component`.
 */
export type UiComponentTarget =
  | 'interfaces'
  | 'react-mui'
  | 'ng-mat'
  | 'rn-paper'
  | 'fl-mat'
  | 'vue-vuetify'
  | 'svelte-tw';

/**
 * Options accepted by `@mono-magic/workspace-plugin:ui-component`.
 */
export interface UiComponentGeneratorSchema {
  /** Component name (e.g., `navbar` or `showcase-catalog`). */
  readonly name: string;
  /** Atomic Design tier (`default: 'organisms'`). */
  readonly tier?: AtomicTier;
  /** Comma-separated target list or `'all'` (`default: 'all'`). */
  readonly targets?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}