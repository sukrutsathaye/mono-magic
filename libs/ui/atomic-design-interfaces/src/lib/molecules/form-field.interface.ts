import type { AtomicSize, BaseMoleculeProps } from '../common/atomic.interface.js';

/** Material 3 form-field container style. */
export type FormFieldAppearance = 'outlined' | 'filled';
/** Whether the label floats only when the control has a value or focus (`auto`) or `always`. */
export type FormFieldFloatLabel = 'auto' | 'always';
/** Whether the hint/error row reserves fixed space (`fixed`) or grows with content (`dynamic`). */
export type FormFieldSubscriptSizing = 'fixed' | 'dynamic';

/** Label, hint and error shell around a single form-control atom. */
export interface FormFieldMoleculeProps extends BaseMoleculeProps {
  label?: string;
  hint?: string;
  /** When set, replaces the hint and puts the field in an error presentation. */
  errorText?: string;
  appearance?: FormFieldAppearance;
  size?: AtomicSize;
  floatLabel?: FormFieldFloatLabel;
  subscriptSizing?: FormFieldSubscriptSizing;
  hideRequiredMarker?: boolean;
}
