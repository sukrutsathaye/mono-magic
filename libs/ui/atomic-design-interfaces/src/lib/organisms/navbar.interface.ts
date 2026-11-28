import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { MenuItem } from '../molecules/menu.interface.js';

/** Supported color-scheme modes for the `MagicNavbar` theme switcher. */
export const NAVBAR_THEME_MODES = ['light', 'dark', 'system'] as const;

/** Color-scheme mode union (`'light' | 'dark' | 'system'`). */
export type MagicThemeMode = (typeof NAVBAR_THEME_MODES)[number];

/** Navigation link or action item rendered inside `MagicNavbar`. */
export interface MagicNavItem {
  /** Unique stable identifier for the navigation item. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Optional target URL when rendered as a link. */
  href?: string;
  /** Optional Material icon string name. */
  icon?: string;
  /** Optional numeric badge count displayed on the item. */
  badgeCount?: number;
  /** Marks the navigation item as currently active. */
  active?: boolean;
  /** Disables interaction on the navigation item when true. */
  disabled?: boolean;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicNavbar` (Organism).
 *
 * Composes brand identity, navigation items, optional search bar, theme mode
 * switcher, notification trigger with badge, and user profile menu.
 */
export interface NavbarOrganismProps extends BaseOrganismProps {
  /** Brand or application title displayed in the leading slot. */
  brandTitle?: string;
  /** Optional brand logo asset/node rendered before `brandTitle`. */
  brandLogo?: unknown;
  /** Primary navigation items displayed in the bar. */
  items?: readonly MagicNavItem[];
  /** Renders an integrated `MagicSearchBar` when true. */
  searchable?: boolean;
  /** Controlled search query string. */
  searchQuery?: string;
  /** Optional placeholder text for the integrated search bar. */
  searchPlaceholder?: string;
  /** Callback fired when the search query changes. */
  onSearchChange?: (query: string) => void;
  /** Current theme mode (`'light' | 'dark' | 'system'`). */
  themeMode?: MagicThemeMode;
  /** Callback fired when the user cycles or selects a theme mode. */
  onThemeModeChange?: (mode: MagicThemeMode) => void;
  /** Fixes the navbar to the top of the scroll container when true. */
  sticky?: boolean;
  /** Applies elevation shadow styling when true. */
  elevated?: boolean;
  /** Callback fired when an enabled navigation item is activated. */
  onNavigate?: (item: MagicNavItem) => void;
  /** Optional unread notification badge count; renders notification trigger when defined or `onNotificationClick` is provided. */
  notificationCount?: number;
  /** Callback fired when the notification trigger button is activated. */
  onNotificationClick?: () => void;
  /** Optional signed-in user display name for the profile avatar/menu trigger. */
  userName?: string;
  /** Optional user profile avatar image URL. */
  userAvatarSrc?: string;
  /** Optional menu items rendered in the user profile `MagicMenu`. */
  userMenuItems?: readonly MenuItem[];
  /** Callback fired when a user profile menu item is selected. */
  onUserMenuSelect?: (item: MenuItem) => void;
  /** Semantic color intent applied to the navbar surface/accents. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Disables interactive controls across the navbar when true. */
  disabled?: boolean;
  /** Displays a loading indicator inside the navbar when true. */
  loading?: boolean;
}

/** Public alias for `NavbarOrganismProps`. */
export type MagicNavbarProps = NavbarOrganismProps;

