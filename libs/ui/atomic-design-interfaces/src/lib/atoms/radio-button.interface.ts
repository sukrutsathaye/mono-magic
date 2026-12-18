import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Side of the control on which a radio label is rendered. */
export type RadioLabelPosition = 'before' | 'after';

/**
 * A single radio choice within a {@link RadioButtonAtomProps} group.
 *
 * @typeParam T - Value type emitted when the option is selected.
 */
export interface RadioOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  labelPosition?: RadioLabelPosition;
  required?: boolean;
}

/**
 * Contract for the **Radio Button** atom: a single-select group of radio options.
 *
 * Implementations expose `role="radiogroup"` with roving arrow-key focus (WAI-ARIA APG radio group).
 *
 * @typeParam T - Option value type.
 */
export interface RadioButtonAtomProps<T = string> extends BaseAtomProps {
  options: readonly RadioOption<T>[];
  value?: T;
  name?: string;
  labelPosition?: RadioLabelPosition;
  required?: boolean;
  disabledInteractive?: boolean;
  disableRipple?: boolean;
  vertical?: boolean;
  color?: ColorIntent;
  size?: AtomicSize;
}
