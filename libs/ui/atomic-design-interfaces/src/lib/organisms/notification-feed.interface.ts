import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { AlertSeverity } from '../molecules/alert.interface.js';

/** Supported stream filter tabs for `MagicNotificationFeed`. */
export const NOTIFICATION_FILTERS = ['all', 'unread', 'critical'] as const;

/** Stream filter union (`'all' | 'unread' | 'critical'`). */
export type MagicNotificationFilter = (typeof NOTIFICATION_FILTERS)[number];

/** Supported notification severity levels for `MagicNotificationFeed`. */
export const NOTIFICATION_SEVERITIES = [
  'info',
  'success',
  'warning',
  'error',
] as const satisfies readonly AlertSeverity[];

/** Semantic severity union for notification items (alias of `AlertSeverity`). */
export type MagicNotificationSeverity = AlertSeverity;

/** Supported inline action button visual variants inside a notification item. */
export type MagicNotificationActionVariant = 'filled' | 'outlined' | 'text';

/** Contextual inline action button rendered on a `MagicNotificationItem`. */
export interface MagicNotificationAction {
  /** Unique stable identifier for the action. */
  id: string;
  /** Visible button label. */
  label: string;
  /** Optional semantic color intent for the action button. */
  color?: ColorIntent;
  /** Optional button visual emphasis variant (`'filled' | 'outlined' | 'text'`). */
  variant?: MagicNotificationActionVariant;
}

/** Individual alert or activity item rendered inside `MagicNotificationFeed`. */
export interface MagicNotificationItem {
  /** Unique stable identifier for the notification item. */
  id: string;
  /** Primary notification heading or summary. */
  title: string;
  /** Detailed notification body text. */
  message: string;
  /** Display-ready timestamp string (e.g., `'2m ago'` or ISO timestamp). */
  timestamp: string;
  /** Semantic severity level (`'info' | 'success' | 'warning' | 'error'`). */
  severity?: AlertSeverity;
  /** Marks the notification as read when true (unread when false/undefined). */
  read?: boolean;
  /** Marks the notification as high-priority/critical for the `'critical'` filter. */
  critical?: boolean;
  /** Optional category label rendered as a `MagicChip` (e.g., `'Posture'`, `'Order'`). */
  category?: string;
  /** Optional leading avatar image URL. */
  avatarSrc?: string;
  /** Optional leading avatar initials/text fallback. */
  avatarText?: string;
  /** Optional Material icon string name displayed when no avatar is provided. */
  icon?: string;
  /** Optional inline action buttons rendered beneath the notification message. */
  actions?: readonly MagicNotificationAction[];
  /** Disables interaction on this notification item when true. */
  disabled?: boolean;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicNotificationFeed` (Organism).
 *
 * Composes `Card`, `ListItem`, `Avatar`, `Badge`, `Chip`, `Button`, and `Tabs`
 * to render a filterable real-time activity/alert stream (`all` / `unread` /
 * `critical`) with unread badges, category chips, and item action callbacks.
 */
export interface NotificationFeedOrganismProps extends BaseOrganismProps {
  /** Feed panel heading title (default `'Notifications'`). */
  title?: string;
  /** Notification items rendered in the feed stream. */
  items: readonly MagicNotificationItem[];
  /** Controlled active filter tab (`'all' | 'unread' | 'critical'`; default `'all'`). */
  activeFilter?: MagicNotificationFilter;
  /** Initial active filter tab when uncontrolled. */
  defaultFilter?: MagicNotificationFilter;
  /** Renders `MagicTabs` filter bar (`All`, `Unread`, `Critical`) with count badges when true. */
  showFilters?: boolean;
  /** Renders a "Mark all read" header action button when true. */
  showMarkAllRead?: boolean;
  /** Renders a "Clear all" header action button when true. */
  showClearAll?: boolean;
  /** Renders item `category` tags as `MagicChip` elements when true. */
  showCategoryChips?: boolean;
  /** Optional maximum height for the scrollable feed container (pixels or CSS length). */
  maxHeight?: number | string;
  /** Message displayed when `items` is empty. */
  emptyMessage?: string;
  /** Message displayed when items exist but none match the active filter. */
  emptyFilterMessage?: string;
  /** Applies elevated card shadow styling when true. */
  elevated?: boolean;
  /** Reduces vertical padding for compact feed density when true. */
  dense?: boolean;
  /** Semantic color intent applied to active tabs, unread indicators, and accents. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Disables interactive controls across the notification feed when true. */
  disabled?: boolean;
  /** Displays a loading indicator inside the feed when true. */
  loading?: boolean;
  /** Callback fired when the active filter tab changes. */
  onFilterChange?: (filter: MagicNotificationFilter) => void;
  /** Callback fired when an enabled notification item is clicked/activated. */
  onItemClick?: (item: MagicNotificationItem) => void;
  /** Callback fired when an inline notification action button is activated. */
  onActionClick?: (
    item: MagicNotificationItem,
    action: MagicNotificationAction
  ) => void;
  /** Callback fired when a notification's read state is toggled. */
  onMarkRead?: (itemId: string, read: boolean) => void;
  /** Callback fired when the "Mark all read" action is activated. */
  onMarkAllRead?: () => void;
  /** Callback fired when a single notification item is dismissed. */
  onDismiss?: (itemId: string) => void;
  /** Callback fired when the "Clear all" action is activated. */
  onClearAll?: () => void;
}

/** Public alias for `NotificationFeedOrganismProps`. */
export type MagicNotificationFeedProps = NotificationFeedOrganismProps;
