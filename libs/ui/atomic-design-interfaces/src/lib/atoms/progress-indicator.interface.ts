import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Shape of a progress indicator: linear `bar` or circular `spinner`. */
export type ProgressIndicatorType = 'bar' | 'spinner';
/**
 * Progress semantics. `determinate` and `buffer` use `value` (0-100); `indeterminate`
 * and `query` animate without a known completion.
 */
export type ProgressIndicatorMode =
  | 'determinate'
  | 'indeterminate'
  | 'buffer'
  | 'query';

/**
 * Contract for the **Progress Indicator** atom: a Material 3 linear or circular progress display.
 *
 * Implementations expose `role="progressbar"` with `aria-valuenow` in determinate modes.
 *
 * @example
 * ```ts
 * const props: ProgressIndicatorAtomProps = { type: 'bar', mode: 'determinate', value: 40 };
 * ```
 */
export interface ProgressIndicatorAtomProps extends BaseAtomProps {
  type?: ProgressIndicatorType;
  mode?: ProgressIndicatorMode;
  value?: number;
  bufferValue?: number;
  diameter?: number;
  strokeWidth?: number;
  color?: ColorIntent;
  size?: AtomicSize;
}
