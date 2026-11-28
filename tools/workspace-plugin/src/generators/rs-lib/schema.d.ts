/**
 * Options accepted by `@mono-magic/workspace-plugin:rs-lib`.
 */
export interface RsLibGeneratorSchema {
  /** Rust crate name (e.g., `kinematics` or `rs-kinematics`). */
  readonly name: string;
  /** Target domain under `libs/` (`default: 'utils'`). */
  readonly domain?: 'utils' | 'data-access' | 'features';
  /** Include `#[repr(C)]` FFI/WASM-ready struct boilerplate (`default: true`). */
  readonly ffiReady?: boolean;
  /** Optional crate description. */
  readonly description?: string;
  /** Additional comma-separated Nx tags. */
  readonly tags?: string;
  /** Skip Prettier formatting pass. */
  readonly skipFormat?: boolean;
}