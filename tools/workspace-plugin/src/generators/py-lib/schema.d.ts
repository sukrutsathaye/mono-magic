import type { ProjectTypeTag } from '../../lib/tags';

/**
 * Options accepted by `@mono-magic/workspace-plugin:py-lib`.
 */
export interface PyLibGeneratorSchema {
  /** Library name (e.g., `telemetry` or `py-telemetry`). */
  readonly name: string;
  /** Target domain under `libs/` (`default: 'utils'`). */
  readonly domain?: 'utils' | 'data-access' | 'features';
  /** Optional explicit `type:*` tag override. */
  readonly type?: ProjectTypeTag;
  /** Optional human-readable package summary. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}