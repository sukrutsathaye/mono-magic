import { createContext, useContext, type ReactNode } from 'react';
import type {
  AtomicSize,
  FormFieldAppearance,
  FormFieldFloatLabel,
  FormFieldSubscriptSizing,
} from '@mono-magic/atomic-design-interfaces';

/**
 * State and accessibility ids that `MagicFormField` shares with the single control it wraps,
 * so the control can wire `aria-labelledby` / `aria-describedby`, error styling and floating-label
 * focus tracking without prop drilling.
 */
export interface MagicFormFieldContextValue {
  controlId: string;
  labelId: string;
  hintId: string;
  errorId: string;
  describedBy?: string;
  label?: string;
  hint?: string;
  errorText?: string;
  hasError: boolean;
  appearance: FormFieldAppearance;
  size: AtomicSize;
  floatLabel: FormFieldFloatLabel;
  subscriptSizing: FormFieldSubscriptSizing;
  hideRequiredMarker: boolean;
  disabled: boolean;
  required: boolean;
  focused: boolean;
  hasValue: boolean;
  setFocused: (focused: boolean) => void;
  setHasValue: (hasValue: boolean) => void;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

/** React context backing {@link MagicFormFieldProvider}. `null` when a control renders outside a form field. */
export const MagicFormFieldContext =
  createContext<MagicFormFieldContextValue | null>(null);

/** Props for {@link MagicFormFieldProvider}. */
export interface MagicFormFieldProviderProps {
  value: MagicFormFieldContextValue;
  children: ReactNode;
}

/**
 * Provides form-field metadata and state to a single nested form-control atom
 * using React 19 `<Context value={...}>` syntax.
 */
export function MagicFormFieldProvider({
  value,
  children,
}: MagicFormFieldProviderProps) {
  return <MagicFormFieldContext value={value}>{children}</MagicFormFieldContext>;
}

/**
 * Reads the enclosing form-field state, if any.
 *
 * @returns The context value, or `null` when the control is used standalone.
 */
export function useMagicFormFieldContext(): MagicFormFieldContextValue | null {
  return useContext(MagicFormFieldContext);
}
