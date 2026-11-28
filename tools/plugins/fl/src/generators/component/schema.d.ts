export type AtomicTier = 'atoms' | 'molecules' | 'organisms' | 'templates';

/**
 * Options accepted by `@mm/fl:fl-component`.
 */
export interface FlComponentGeneratorSchema {
  /** Component name (e.g., `navbar` or `showcase-catalog`). */
  readonly name: string;
  /** Atomic Design tier (`default: 'atoms'`). */
  readonly tier?: AtomicTier;
  /** Target Flutter UI library directory (`default: 'libs/ui/fl-mat'`). */
  readonly projectRoot?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}