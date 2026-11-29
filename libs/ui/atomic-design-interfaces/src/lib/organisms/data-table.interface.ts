import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Supported sort directions for `MagicDataTable` columns. */
export const DATA_TABLE_SORT_DIRECTIONS = ['asc', 'desc'] as const;

/** Sort direction union (`'asc' | 'desc'`). */
export type MagicSortDirection = (typeof DATA_TABLE_SORT_DIRECTIONS)[number];

/** Supported horizontal text alignments for `MagicDataTable` columns. */
export const DATA_TABLE_COLUMN_ALIGNS = ['left', 'center', 'right'] as const;

/** Column horizontal alignment union (`'left' | 'center' | 'right'`). */
export type MagicDataTableAlign = (typeof DATA_TABLE_COLUMN_ALIGNS)[number];

/** Column descriptor rendered inside `MagicDataTable`. */
export interface MagicDataTableColumn<T = Record<string, unknown>> {
  /** Unique stable identifier for the column. */
  id: string;
  /** Visible column header label. */
  header: string;
  /** Optional property key on each row used to read the default cell value. */
  accessorKey?: keyof T & string;
  /** Horizontal alignment for header and body cells in this column. */
  align?: MagicDataTableAlign;
  /** Enables interactive sorting on this column when true. */
  sortable?: boolean;
  /** Optional fixed or preferred column width (CSS string or pixels). */
  width?: string | number;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicDataTable` (Organism).
 *
 * Composes typed columns, client/server sorting, row selection, search/filter
 * toolbar, expandable row drill-down, empty/loading states, and pagination.
 */
export interface DataTableOrganismProps<T = Record<string, unknown>>
  extends BaseOrganismProps {
  /** Column definitions rendered in the table header and body. */
  columns: readonly MagicDataTableColumn<T>[];
  /** Data rows rendered in the table body. */
  rows: readonly T[];
  /** Optional stable key extractor for each row (defaults to `row.id` or index). */
  rowKey?: (row: T, index: number) => string;
  /** Controlled active sort column ID. */
  sortBy?: string;
  /** Controlled active sort direction (`'asc' | 'desc'`). */
  sortDirection?: MagicSortDirection;
  /** Callback fired when a sortable column header is activated. */
  onSortChange?: (columnId: string, direction: MagicSortDirection) => void;
  /** Renders an integrated `MagicSearchBar` toolbar when true. */
  searchable?: boolean;
  /** Controlled search query string. */
  searchQuery?: string;
  /** Optional placeholder text for the integrated search bar. */
  searchPlaceholder?: string;
  /** Callback fired when the search query changes. */
  onSearchChange?: (query: string) => void;
  /** Enables pagination footer (`MagicPagination`) when true. */
  paginated?: boolean;
  /** Controlled 1-indexed active page number. */
  page?: number;
  /** Number of rows displayed per page (default: 10). */
  pageSize?: number;
  /** Optional total row count for server-side pagination (defaults to filtered row count). */
  totalItems?: number;
  /** Callback fired when the active 1-indexed page changes. */
  onPageChange?: (page: number) => void;
  /** Enables row selection checkboxes when true. */
  selectable?: boolean;
  /** Controlled list of selected row keys. */
  selectedRowKeys?: readonly string[];
  /** Callback fired when the selected row keys change. */
  onSelectedRowKeysChange?: (keys: string[]) => void;
  /** Enables expandable row toggle controls and detail panels when true. */
  expandable?: boolean;
  /** Controlled list of currently expanded row keys. */
  expandedRowKeys?: readonly string[];
  /** Callback fired when the expanded row keys change. */
  onExpandedRowKeysChange?: (keys: string[]) => void;
  /** Displays a loading indicator overlay/bar when true. */
  loading?: boolean;
  /** Message displayed when no rows match the current filter or dataset is empty. */
  emptyMessage?: string;
  /** Reduces vertical cell padding for compact data density when true. */
  dense?: boolean;
  /** Disables interactive controls across the table when true. */
  disabled?: boolean;
  /** Semantic color intent applied to accents, active sorts, and selections. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Optional accessible caption or toolbar title describing the table dataset. */
  caption?: string;
  /** Callback fired when a data row is clicked/activated. */
  onRowClick?: (row: T, index: number) => void;
}

/** Public alias for `DataTableOrganismProps`. */
export type MagicDataTableProps<T = Record<string, unknown>> =
  DataTableOrganismProps<T>;
