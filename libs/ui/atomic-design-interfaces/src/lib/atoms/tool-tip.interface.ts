import type { BaseAtomProps } from '../common/atomic.interface.js';

/** Placement of a tooltip relative to its trigger (`before`/`after` follow text direction). */
export type ToolTipPosition =
  | 'above'
  | 'below'
  | 'left'
  | 'right'
  | 'before'
  | 'after';

/** How the tooltip responds to touch: `auto` (long-press), always `on`, or `off`. */
export type ToolTipTouchGestures = 'auto' | 'on' | 'off';

/**
 * Contract for the **Tool Tip** atom: a short, non-interactive hint shown on hover, focus or long-press.
 *
 * Implementations link the tooltip to its trigger via `aria-describedby` (WAI-ARIA APG tooltip pattern).
 *
 * @example
 * ```ts
 * const props: ToolTipAtomProps = { message: 'Copy to clipboard', position: 'above', showDelay: 300 };
 * ```
 */
export interface ToolTipAtomProps extends BaseAtomProps {
  message: string;
  label?: string;
  position?: ToolTipPosition;
  showDelay?: number;
  hideDelay?: number;
  touchGestures?: ToolTipTouchGestures;
}
