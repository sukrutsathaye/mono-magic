/**
 * Options accepted by `@mm/fl:fl-app`.
 */
export interface FlAppGeneratorSchema {
  /** Flutter application name (e.g., `sandbox-fl` or `quanti-fit-mobile`). */
  readonly name: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}