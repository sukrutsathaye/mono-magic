import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { ButtonVariant } from '../atoms/button.interface.js';

/**
 * Lifecycle states a Reflective Learning topic card can show.
 *
 * - `ready`: content and questions are available to students.
 * - `ingesting`: the source is still being scraped, analysed or generated.
 * - `needs-review`: content is ready but a teacher has not curated its keywords yet.
 * - `failed`: ingestion stopped with an error.
 */
export const TOPIC_CARD_STATUSES = [
  'ready',
  'ingesting',
  'needs-review',
  'failed',
] as const;

/** Topic card lifecycle state union. */
export type MagicTopicStatus = (typeof TOPIC_CARD_STATUSES)[number];

/** Status filter values offered by `MagicTopicCatalogGrid` (`'all'` plus every status). */
export const TOPIC_CATALOG_FILTERS = ['all', ...TOPIC_CARD_STATUSES] as const;

/** Status filter union (`'all' | MagicTopicStatus`). */
export type MagicTopicCatalogFilter = (typeof TOPIC_CATALOG_FILTERS)[number];

/** Viewer roles that decide which card actions `MagicTopicCatalogGrid` shows. */
export const TOPIC_CATALOG_ROLES = ['student', 'teacher', 'admin'] as const;

/** Viewer role union (`'student' | 'teacher' | 'admin'`). */
export type MagicTopicCatalogRole = (typeof TOPIC_CATALOG_ROLES)[number];

/** Responsive grid column counts supported by `MagicTopicCatalogGrid`. */
export const TOPIC_CATALOG_COLUMNS = [1, 2, 3, 4] as const;

/** Grid column count union. */
export type MagicTopicCatalogColumns = (typeof TOPIC_CATALOG_COLUMNS)[number];

/** One topic rendered as a card in `MagicTopicCatalogGrid`. */
export interface MagicTopicCardItem {
  /** Stable topic identifier. */
  id: string;
  /** Topic title shown as the card heading. */
  title: string;
  /** Optional one-line summary shown under the title. */
  summary?: string;
  /** Optional human-readable source label (e.g., `'Wikipedia'`, `'Markdown'`). */
  sourceLabel?: string;
  /** Number of paragraphs in the topic. */
  paragraphCount: number;
  /** Optional number of chapters (defaults to `ceil(paragraphCount / 10)` in implementations). */
  chapterCount?: number;
  /** Optional total keyword count, shown to teachers and admins. */
  keywordCount?: number;
  /** Optional teacher-approved keyword count, shown to teachers and admins. */
  approvedKeywordCount?: number;
  /** Lifecycle state (default `'ready'`). */
  status?: MagicTopicStatus;
  /** Optional 0-100 progress: reading progress when ready, ingestion progress while ingesting. */
  progressPercent?: number;
  /** Optional searchable tags rendered as chips. */
  tags?: readonly string[];
  /** Optional preformatted "updated" label (e.g., `'2 days ago'`). */
  updatedLabel?: string;
  /** Disables this card's actions when true. */
  disabled?: boolean;
}

/** Action button rendered on every eligible topic card. */
export interface MagicTopicCardAction {
  /** Stable action identifier emitted on activation (e.g., `'read'`, `'quiz'`, `'curate'`). */
  id: string;
  /** Visible button label. */
  label: string;
  /** Optional leading Material icon name. */
  icon?: string;
  /** Roles allowed to see the action (default: every role). */
  roles?: readonly MagicTopicCatalogRole[];
  /** Statuses on which the action is enabled (default: `['ready']`). */
  enabledStatuses?: readonly MagicTopicStatus[];
  /** Button emphasis (default `'outlined'`; the first visible action defaults to `'filled'`). */
  variant?: ButtonVariant;
  /** Semantic color intent (defaults to the catalog `color`). */
  color?: ColorIntent;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicTopicCatalogGrid` (Organism).
 *
 * Composes `SearchBar`, `Chip`, `Card`, `Badge`, `ProgressIndicator` and `Button`
 * into a searchable, status-filterable grid of Reflective Learning topics whose
 * card actions depend on the viewer's role.
 */
export interface TopicCatalogGridOrganismProps extends BaseOrganismProps {
  /** Optional heading rendered above the grid. */
  title?: string;
  /** Optional supporting text rendered under `title`. */
  subtitle?: string;
  /** Topics to render. */
  topics: readonly MagicTopicCardItem[];
  /** Viewer role used to filter `actions` and show curation counts (default `'student'`). */
  role?: MagicTopicCatalogRole;
  /** Card actions; defaults to Read (all roles) and Curate (teacher, admin). */
  actions?: readonly MagicTopicCardAction[];
  /** Renders the search bar when true (default `true`). */
  searchable?: boolean;
  /** Controlled search query matched against title, summary and tags. */
  searchQuery?: string;
  /** Search bar placeholder text. */
  searchPlaceholder?: string;
  /** Renders the status filter chips when true (default: true for teachers and admins). */
  showStatusFilter?: boolean;
  /** Controlled status filter. */
  statusFilter?: MagicTopicCatalogFilter;
  /** Initial status filter when uncontrolled (default `'all'`). */
  defaultStatusFilter?: MagicTopicCatalogFilter;
  /** Maximum grid columns on wide screens (default `3`). */
  columns?: MagicTopicCatalogColumns;
  /** Message shown when `topics` is empty. */
  emptyMessage?: string;
  /** Message shown when topics exist but none match the search or filter. */
  emptyFilterMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent for actions and accents. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every interactive control when true. */
  disabled?: boolean;
  /** Shows a loading indicator when true. */
  loading?: boolean;
  /** Fires when the search query changes. */
  onSearchChange?: (query: string) => void;
  /** Fires when the status filter changes. */
  onStatusFilterChange?: (filter: MagicTopicCatalogFilter) => void;
  /** Fires when a card action is activated. */
  onActionClick?: (event: {
    topic: MagicTopicCardItem;
    action: MagicTopicCardAction;
  }) => void;
}

/** Public alias for `TopicCatalogGridOrganismProps`. */
export type MagicTopicCatalogGridProps = TopicCatalogGridOrganismProps;
