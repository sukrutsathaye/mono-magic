import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Supported status indicators for `MagicShowcaseItem` cards. */
export const SHOWCASE_STATUSES = [
  'passing',
  'warning',
  'failing',
  'pending',
] as const;

/** Status indicator union (`'passing' | 'warning' | 'failing' | 'pending'`). */
export type MagicShowcaseStatus = (typeof SHOWCASE_STATUSES)[number];

/** Supported responsive grid column counts for `MagicShowcaseCatalog`. */
export const SHOWCASE_COLUMNS = [1, 2, 3, 4] as const;

/** Responsive grid column count union (`1 | 2 | 3 | 4`). */
export type MagicShowcaseColumns = (typeof SHOWCASE_COLUMNS)[number];

/** Percentage metric bar rendered inside a `MagicShowcaseItem` card. */
export interface MagicShowcaseMetric {
  /** Human-readable metric label (e.g., `'Lines'`, `'Branches'`). */
  label: string;
  /** Metric percentage value in the range `0`–`100`. */
  value: number;
  /** Optional minimum passing threshold (`0`–`100`) used for semantic color feedback. */
  threshold?: number;
}

/** Catalog item card descriptor rendered inside `MagicShowcaseCatalog`. */
export interface MagicShowcaseItem {
  /** Unique stable identifier for the catalog item. */
  id: string;
  /** Primary display title for the showcase card. */
  title: string;
  /** Optional monorepo or npm package name (e.g., `'@mono-magic/react-mui'`). */
  packageName?: string;
  /** Category key used for filter chips (e.g., `'storybook'`, `'widgetbook'`, `'utils'`). */
  category: string;
  /** Optional framework or runtime label (e.g., `'React 19 + MUI v9'`). */
  framework?: string;
  /** Optional concise summary describing the showcase item. */
  description?: string;
  /** Optional keyword tags displayed as compact chips on the card. */
  tags?: readonly string[];
  /** Optional URL for the primary card action link. */
  primaryHref?: string;
  /** Optional label for the primary card action button (defaults to `'Open'`). */
  primaryLabel?: string;
  /** Optional URL for the secondary card action link. */
  secondaryHref?: string;
  /** Optional label for the secondary card action button (defaults to `'Details'`). */
  secondaryLabel?: string;
  /** Optional percentage metrics rendered as progress indicators with threshold colors. */
  metrics?: readonly MagicShowcaseMetric[];
  /** Optional health/build status badge displayed on the card. */
  status?: MagicShowcaseStatus;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicShowcaseCatalog` (Organism).
 *
 * Composes `MagicCard`, `MagicChip`, `MagicBadge`, `MagicProgressIndicator`,
 * `MagicSearchBar`, and `MagicButton` into a filterable, searchable showcase grid.
 */
export interface MagicShowcaseCatalogProps extends BaseOrganismProps {
  /** Optional catalog section heading displayed above the filter toolbar. */
  title?: string;
  /** Optional descriptive subtitle rendered beneath `title`. */
  subtitle?: string;
  /** Catalog items rendered as showcase cards in the responsive grid. */
  items: readonly MagicShowcaseItem[];
  /** Optional explicit list of category filter chip labels (auto-derived from `items` when omitted). */
  categories?: readonly string[];
  /** Controlled active category filter (`'All'` or empty string shows all items). */
  selectedCategory?: string;
  /** Callback fired when a category filter chip is selected. */
  onCategoryChange?: (category: string) => void;
  /** Renders an integrated `MagicSearchBar` filter toolbar when true. */
  searchable?: boolean;
  /** Controlled search query string. */
  searchQuery?: string;
  /** Optional placeholder text for the integrated search bar. */
  searchPlaceholder?: string;
  /** Callback fired when the search query changes. */
  onSearchChange?: (query: string) => void;
  /** Maximum number of grid columns on wide viewports (`1 | 2 | 3 | 4`, default: `3`). */
  columns?: MagicShowcaseColumns;
  /** Message displayed when no catalog items match the active filters or `items` is empty. */
  emptyMessage?: string;
  /** Displays a loading indicator when true. */
  loading?: boolean;
  /** Disables interactive filter, search, and card actions when true. */
  disabled?: boolean;
  /** Semantic color intent applied to active filters and primary accents. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Callback fired when a catalog card or its primary action is activated. */
  onSelectItem?: (item: MagicShowcaseItem) => void;
}

/** Alias matching the `<Name>OrganismProps` naming convention. */
export type ShowcaseCatalogOrganismProps = MagicShowcaseCatalogProps;

