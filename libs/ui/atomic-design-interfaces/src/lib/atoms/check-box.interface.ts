import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Side of the control on which the checkbox label is rendered. */
export type CheckBoxLabelPosition = 'before' | 'after';

/**
 * Hierarchical task node for parent/child checkbox trees, where a parent shows the
 * indeterminate state while only some `subtasks` are checked.
 */
export interface CheckBoxTask {
  id?: string;
  name: string;
  checked?: boolean;
  disabled?: boolean;
  subtasks?: readonly CheckBoxTask[];
}

/**
 * Contract for the **Check Box** atom: a binary (or indeterminate) selection control.
 *
 * Supply `tasks` to render a parent checkbox with nested subtasks (WAI-ARIA APG mixed checkbox pattern).
 *
 * @example
 * ```ts
 * const props: CheckBoxAtomProps = { label: 'Accept terms', required: true };
 * ```
 */
export interface CheckBoxAtomProps extends BaseAtomProps {
  label?: string;
  checked?: boolean;
  indeterminate?: boolean;
  required?: boolean;
  labelPosition?: CheckBoxLabelPosition;
  disableRipple?: boolean;
  disabledInteractive?: boolean;
  color?: ColorIntent;
  size?: AtomicSize;
  name?: string;
  checkboxValue?: string;
  tasks?: readonly CheckBoxTask[];
}
