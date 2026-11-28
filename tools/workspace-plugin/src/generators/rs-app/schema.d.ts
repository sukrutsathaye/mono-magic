/**
 * Options accepted by `@mono-magic/workspace-plugin:rs-app`.
 */
export interface RsAppGeneratorSchema {
  /** Rust application/worker name (e.g., `lidar-worker` or `api-rs-lidar-worker`). */
  readonly name: string;
  /** Optional crate description. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}