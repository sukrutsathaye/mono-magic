/**
 * Options accepted by `@mono-magic/workspace-plugin:proto-lib`.
 */
export interface ProtoLibGeneratorSchema {
  /** Protobuf schema package name (e.g., `telemetry` or `proto-telemetry`). */
  readonly name: string;
  /** Target domain under `libs/` (`default: 'data-access'`). */
  readonly domain?: 'data-access' | 'ui';
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}