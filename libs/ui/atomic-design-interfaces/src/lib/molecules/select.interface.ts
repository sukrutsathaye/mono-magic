import type { FormFieldMoleculeProps } from './form-field.interface.js';

/**
 * A single selectable option.
 *
 * @typeParam T - Option value type.
 */
export interface SelectOption<T = string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * A labelled group of options (rendered as an `optgroup` or grouped list section).
 *
 * @typeParam T - Option value type.
 */
export interface SelectOptionGroup<T = string | number> {
  label: string;
  disabled?: boolean;
  options: readonly SelectOption<T>[];
}

/**
 * Contract for the **Select** molecule: a single- or multi-select dropdown inside a form-field shell.
 *
 * Extends {@link FormFieldMoleculeProps} for label, hint and error. Implementations follow the
 * WAI-ARIA APG select-only combobox pattern.
 *
 * @typeParam T - Option value type.
 */
export interface SelectMoleculeProps<T = string | number>
  extends FormFieldMoleculeProps {
  options?: readonly SelectOption<T>[];
  optionGroups?: readonly SelectOptionGroup<T>[];
  value?: T | readonly T[] | null;
  placeholder?: string;
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  disableRipple?: boolean;
  customTriggerSummary?: boolean;
  panelClass?: string;
}
