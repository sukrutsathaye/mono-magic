import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Interaction model of a chip set: static, selectable (filter), input (removable/editable) or draggable. */
export type ChipVariant = 'basic' | 'selectable' | 'input' | 'draggable';
/** Layout direction of a chip set. */
export type ChipOrientation = 'horizontal' | 'vertical';

/** A single chip rendered inside a chip set, with optional avatar, icon and edit/remove affordances. */
export interface ChipItem {
  id?: string;
  label: string;
  removable?: boolean;
  disabled?: boolean;
  editable?: boolean;
  selectable?: boolean;
  selected?: boolean;
  avatarSrc?: string;
  avatarAlt?: string;
  leadingIcon?: string;
}

/**
 * Contract for the **Chip** atom: a compact set of filter, input or assist chips.
 *
 * Pass a single `label` for one chip or `chips` for a set. Selectable sets expose `role="listbox"`
 * with `aria-selected` per chip.
 */
export interface ChipAtomProps extends BaseAtomProps {
  chips?: readonly ChipItem[];
  label?: string;
  variant?: ChipVariant;
  color?: ColorIntent;
  size?: AtomicSize;
  removable?: boolean;
  editable?: boolean;
  selectable?: boolean;
  multiple?: boolean;
  hideSelectionIndicator?: boolean;
  orientation?: ChipOrientation;
  disableRipple?: boolean;
  inputPlaceholder?: string;
}
