import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Whether a button-toggle group allows one (`single`) or many (`multiple`) selected options. */
export type ButtonToggleSelectionMode = 'single' | 'multiple';
/** Visual style of a button-toggle group (`standard` Material 3 or `legacy` outlined). */
export type ButtonToggleAppearance = 'standard' | 'legacy';

/**
 * A single option rendered as one toggle button inside a group.
 *
 * @typeParam T - Value type emitted when the option is selected.
 */
export interface ButtonToggleOption<T = string> {
  value: T;
  label: string;
  icon?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

/**
 * Contract for the **Button Toggle** atom: a segmented group of mutually exclusive or multi-select toggles.
 *
 * Implementations expose `role="group"` (or `radiogroup` in single mode) with `aria-pressed` /
 * `aria-checked` on each option (WAI-ARIA APG toolbar / radio group patterns).
 *
 * @typeParam T - Option value type.
 */
export interface ButtonToggleAtomProps<T = string> extends BaseAtomProps {
  options: readonly ButtonToggleOption<T>[];
  value?: T | readonly T[];
  selectionMode?: ButtonToggleSelectionMode;
  vertical?: boolean;
  appearance?: ButtonToggleAppearance;
  hideSelectionIndicator?: boolean;
  disabledInteractive?: boolean;
  size?: AtomicSize;
  color?: ColorIntent;
  name?: string;
  required?: boolean;
}
