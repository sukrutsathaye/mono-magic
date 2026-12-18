import type {
  AtomicSize,
  BaseMoleculeProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Element that opens the menu: a labelled button or an icon button. */
export type MenuTriggerType = 'button' | 'icon';
/** Horizontal side of the trigger the menu panel opens toward. */
export type MenuPositionX = 'before' | 'after';
/** Vertical side of the trigger the menu panel opens toward. */
export type MenuPositionY = 'above' | 'below';
/** Why a menu closed: item `click`, `keydown` (Escape), `tab` out, or `void` when closed programmatically. */
export type MenuCloseReason = void | 'click' | 'keydown' | 'tab';

/** A single menu entry. Supply `children` to render a nested sub-menu. */
export interface MenuItem {
  id?: string;
  label: string;
  icon?: string;
  link?: string;
  disabled?: boolean;
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox';
  disableRipple?: boolean;
  children?: readonly MenuItem[];
}

/**
 * Contract for the **Menu** molecule: a trigger button plus a popup list of actions.
 *
 * Implementations follow the WAI-ARIA APG menu button pattern (`aria-haspopup`, `aria-expanded`,
 * arrow-key navigation, Escape to close and return focus).
 *
 * @example
 * ```ts
 * const props: MenuMoleculeProps = {
 *   triggerLabel: 'Options',
 *   items: [{ label: 'Edit', icon: 'edit' }, { label: 'Delete', icon: 'delete' }],
 * };
 * ```
 */
export interface MenuMoleculeProps extends BaseMoleculeProps {
  items: readonly MenuItem[];
  triggerLabel?: string;
  triggerIcon?: string;
  triggerType?: MenuTriggerType;
  xPosition?: MenuPositionX;
  yPosition?: MenuPositionY;
  overlapTrigger?: boolean;
  hasBackdrop?: boolean;
  disabled?: boolean;
  size?: AtomicSize;
  color?: ColorIntent;
}
