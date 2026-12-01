import type {
  AtomicSize,
  BaseAtomProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Placement of a badge relative to its host element (Angular Material `matBadgePosition` superset). */
export type BadgePosition =
  | 'above after'
  | 'above before'
  | 'below after'
  | 'below before'
  | 'above'
  | 'below'
  | 'before'
  | 'after';

/**
 * Contract for the **Badge** atom: a small status or count indicator anchored to a host element.
 *
 * Implementations must expose the content to assistive tech via `description` (WCAG 2.1 SC 1.1.1).
 *
 * @example
 * ```ts
 * const props: BadgeAtomProps = { content: 3, color: 'error', position: 'above after' };
 * ```
 */
export interface BadgeAtomProps extends BaseAtomProps {
  /** Text or number displayed inside the badge. */
  content?: string | number;
  color?: ColorIntent;
  size?: AtomicSize;
  position?: BadgePosition;
  overlap?: boolean;
  hidden?: boolean;
  /** Accessible description for screen readers. */
  description?: string;
  /** Fallback text when no content is projected. */
  label?: string;
  /** Fallback icon name when no content is projected. */
  icon?: string;
}
