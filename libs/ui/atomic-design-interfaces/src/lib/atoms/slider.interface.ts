import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/**
 * Contract for the **Slider** atom: a single-thumb or range (`range: true`) value slider.
 *
 * Range sliders use `startValue` / `endValue`; single sliders use `value`. Each thumb exposes
 * `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and `displayWith`
 * formats the visible and announced value.
 *
 * @example
 * ```ts
 * const props: SliderAtomProps = { min: 0, max: 100, step: 5, value: 25, discrete: true };
 * ```
 */
export interface SliderAtomProps extends BaseAtomProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  range?: boolean;
  startValue?: number;
  endValue?: number;
  discrete?: boolean;
  showTickMarks?: boolean;
  disableRipple?: boolean;
  color?: ColorIntent;
  size?: AtomicSize;
  displayWith?: (value: number) => string;
}
