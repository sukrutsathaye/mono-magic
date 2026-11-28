/**
 * Options accepted by `@mono-magic/workspace-plugin:py-service`.
 */
export interface PyServiceGeneratorSchema {
  /** Service name (e.g., `pose-coach` or `api-pose-coach`). */
  readonly name: string;
  /** Default local dev port (`default: 8000`). */
  readonly port?: number;
  /** Optional human-readable description. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}