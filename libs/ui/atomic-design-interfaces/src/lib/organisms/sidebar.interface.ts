import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Supported layout variants for `MagicSidebar`. */
export const SIDEBAR_VARIANTS = ['persistent', 'mini', 'modal'] as const;

/** Layout variant union (`'persistent' | 'mini' | 'modal'`). */
export type MagicSidebarVariant = (typeof SIDEBAR_VARIANTS)[number];

/** Supported viewport anchor positions for `MagicSidebar`. */
export const SIDEBAR_POSITIONS = ['left', 'right'] as const;

/** Anchor position union (`'left' | 'right'`). */
export type MagicSidebarPosition = (typeof SIDEBAR_POSITIONS)[number];

/** Navigation item rendered inside `MagicSidebar` (supports nested children). */
export interface MagicSidebarItem {
  /** Unique stable identifier for the navigation item. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Optional Material icon string name. */
  icon?: string;
  /** Optional target URL when rendered as a link. */
  href?: string;
  /** Optional numeric badge count displayed on the item. */
  badgeCount?: number;
  /** Optional semantic color intent for the item badge. */
  badgeColor?: ColorIntent;
  /** Marks the navigation item as currently active. */
  active?: boolean;
  /** Disables interaction on the navigation item when true. */
  disabled?: boolean;
  /** Optional tooltip text displayed in mini-rail/collapsed mode. */
  tooltip?: string;
  /** Optional nested child navigation items. */
  children?: readonly MagicSidebarItem[];
}

/** Collapsible or static section grouping navigation items inside `MagicSidebar`. */
export interface MagicSidebarGroup {
  /** Unique stable identifier for the navigation group. */
  id: string;
  /** Optional visible section heading. */
  title?: string;
  /** Optional Material icon string name for the group header. */
  icon?: string;
  /** Enables accordion collapse/expand behavior for the group when true. */
  collapsible?: boolean;
  /** Initial expanded state when `expandedGroupIds` is uncontrolled. */
  defaultExpanded?: boolean;
  /** Navigation items belonging to this group. */
  items: readonly MagicSidebarItem[];
}

/**
 * Framework-agnostic Atomic Design contract for `MagicSidebar` (Organism).
 *
 * Composes `ListItem`, `Badge`, `Accordion`, `Button`, and `ToolTip` to provide
 * persistent, collapsible mini-rail, and modal navigation drawers with nested
 * navigation groups and active route highlighting.
 */
export interface SidebarOrganismProps extends BaseOrganismProps {
  /** Drawer layout variant (`'persistent' | 'mini' | 'modal'`; default `'persistent'`). */
  variant?: MagicSidebarVariant;
  /** Viewport edge to which the drawer is anchored (`'left' | 'right'`; default `'left'`). */
  position?: MagicSidebarPosition;
  /** Controlled open/drawer visibility state (default `true` for persistent/mini, `false` for modal). */
  open?: boolean;
  /** Controlled mini-rail collapsed state. */
  collapsed?: boolean;
  /** Initial mini-rail collapsed state when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Expanded drawer width in pixels or CSS length (default `260`). */
  width?: number | string;
  /** Collapsed mini-rail width in pixels or CSS length (default `72`). */
  collapsedWidth?: number | string;
  /** Primary brand or section title rendered in the sidebar header. */
  headerTitle?: string;
  /** Optional secondary subtitle rendered in the sidebar header. */
  headerSubtitle?: string;
  /** Optional brand logo asset/node rendered in the sidebar header. */
  headerLogo?: unknown;
  /** Optional custom footer content/node rendered at the bottom of the sidebar. */
  footerContent?: unknown;
  /** Flat or nested top-level navigation items. */
  items?: readonly MagicSidebarItem[];
  /** Grouped (and optionally collapsible) navigation sections. */
  groups?: readonly MagicSidebarGroup[];
  /** Controlled identifier of the currently active navigation item. */
  activeItemId?: string;
  /** Controlled list of expanded group identifiers. */
  expandedGroupIds?: readonly string[];
  /** Renders a built-in collapse/expand toggle button when true. */
  showCollapseToggle?: boolean;
  /** Renders modal variant inline without a viewport portal (for deterministic visual baselines). */
  disablePortal?: boolean;
  /** Semantic color intent applied to active highlights and accents. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Disables interactive controls across the sidebar when true. */
  disabled?: boolean;
  /** Displays a loading indicator inside the sidebar when true. */
  loading?: boolean;
  /** Callback fired when the drawer open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when the mini-rail collapsed state changes. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Callback fired when an enabled navigation item is selected. */
  onSelect?: (item: MagicSidebarItem) => void;
  /** Callback fired when the set of expanded group IDs changes. */
  onExpandedGroupsChange?: (groupIds: string[]) => void;
}

/** Public alias for `SidebarOrganismProps`. */
export type MagicSidebarProps = SidebarOrganismProps;
