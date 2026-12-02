import type { BaseTemplateProps } from '../common/atomic.interface.js';
import type { MenuItem } from '../molecules/menu.interface.js';
import type { MagicNavItem } from '../organisms/navbar.interface.js';
import type {
  MagicTopicCardAction,
  MagicTopicCardItem,
  MagicTopicCatalogFilter,
  MagicTopicCatalogRole,
  TopicCatalogGridOrganismProps,
} from '../organisms/topic-catalog-grid.interface.js';

/** Topic catalog props the template forwards (role and callbacks are template-level). */
export type MagicTopicLibraryCatalogProps = Omit<
  TopicCatalogGridOrganismProps,
  | 'id'
  | 'testId'
  | 'ariaLabel'
  | 'role'
  | 'onSearchChange'
  | 'onStatusFilterChange'
  | 'onActionClick'
>;

/** A headline figure shown above the catalog. */
export interface MagicTopicLibraryStat {
  /** Stable id. */
  id: string;
  /** Label, e.g. "Topics ready". */
  label: string;
  /** Value, e.g. `12` or `"80%"`. */
  value: string | number;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicTopicLibraryTemplate` (Template).
 *
 * The home page after sign-in: `Navbar`, a page heading with optional
 * headline stats and a primary action (e.g. "Add topic" for teachers and
 * admins), then the `TopicCatalogGrid`.
 */
export interface TopicLibraryTemplateProps extends BaseTemplateProps {
  /** Product name in the navbar. */
  brandTitle: string;
  /** Navbar items. */
  navItems?: readonly MagicNavItem[];
  /** Signed-in user's display name. */
  userName?: string;
  /** Navbar user menu items (default: Sign out). */
  userMenuItems?: readonly MenuItem[];
  /** Viewer role; drives catalog actions and the primary action. */
  role?: MagicTopicCatalogRole;
  /** Page heading. */
  heading?: string;
  /** Text under the heading. */
  subheading?: string;
  /** Headline figures. */
  stats?: readonly MagicTopicLibraryStat[];
  /** Primary action label; hidden for students and when unset. */
  primaryActionLabel?: string;
  /** Props forwarded to the topic catalog. */
  catalog: MagicTopicLibraryCatalogProps;
  /** Fires when a navbar item is activated. */
  onNavigate?: (item: MagicNavItem) => void;
  /** Fires when a user menu item is chosen. */
  onUserMenuSelect?: (item: MenuItem) => void;
  /** Fires when the primary action is activated. */
  onPrimaryAction?: () => void;
  /** Fires when the catalog search changes. */
  onSearchChange?: (query: string) => void;
  /** Fires when the catalog status filter changes. */
  onStatusFilterChange?: (filter: MagicTopicCatalogFilter) => void;
  /** Fires when a topic card action is activated. */
  onActionClick?: (topic: MagicTopicCardItem, action: MagicTopicCardAction) => void;
}

/** Public alias for `TopicLibraryTemplateProps`. */
export type MagicTopicLibraryTemplateProps = TopicLibraryTemplateProps;
