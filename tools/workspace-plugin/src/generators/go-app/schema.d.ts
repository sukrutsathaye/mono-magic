/**
 * Options accepted by `@mono-magic/workspace-plugin:go-app`.
 */
export interface GoAppGeneratorSchema {
  /** Go service name (e.g., `realtime-hub` or `api-go-realtime-hub`). */
  readonly name: string;
  /** Default HTTP listen port (`default: 8080`). */
  readonly port?: number;
  /** Optional human-readable description. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}