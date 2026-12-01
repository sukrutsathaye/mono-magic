import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Side of the switch on which its label is rendered. */
export type SlideToggleLabelPosition = 'before' | 'after';

/**
 * Contract for the **Slide Toggle** atom: a Material 3 on/off switch.
 *
 * Implementations expose `role="switch"` with `aria-checked` (WAI-ARIA APG switch pattern).
 */
export interface SlideToggleAtomProps extends BaseAtomProps {
  label?: string;
  checked?: boolean;
  required?: boolean;
  hideIcon?: boolean;
  labelPosition?: SlideToggleLabelPosition;
  disableRipple?: boolean;
  disabledInteractive?: boolean;
  color?: ColorIntent;
  size?: AtomicSize;
  name?: string;
}
