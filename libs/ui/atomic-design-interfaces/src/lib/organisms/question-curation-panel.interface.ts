import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Approval filters offered by `MagicQuestionCurationPanel`. */
export const QUESTION_CURATION_FILTERS = ['all', 'pending', 'approved'] as const;

/** Approval filter union (`'all' | 'pending' | 'approved'`). */
export type MagicQuestionCurationFilter =
  (typeof QUESTION_CURATION_FILTERS)[number];

/** One generated question a teacher can edit and approve. */
export interface MagicCurationQuestion {
  /** Stable question identifier. */
  id: string;
  /** Keyword the question is about. */
  keyword: string;
  /** Question prompt shown to students. */
  prompt: string;
  /** Optional reference answer used for grading. */
  referenceAnswer?: string;
  /** True when a teacher has approved the question. */
  approved: boolean;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicQuestionCurationPanel` (Organism).
 *
 * Composes `Card`, `Chip`, `SearchBar`, `SlideToggle`, `FormField` and `Button`
 * into a filterable list of generated questions. Teachers toggle approval
 * inline and edit a prompt in place, saving or cancelling the edit.
 */
export interface QuestionCurationPanelOrganismProps extends BaseOrganismProps {
  /** Optional heading. */
  title?: string;
  /** Questions to curate. */
  questions: readonly MagicCurationQuestion[];
  /** Controlled approval filter. */
  filter?: MagicQuestionCurationFilter;
  /** Initial approval filter when uncontrolled (default `'all'`). */
  defaultFilter?: MagicQuestionCurationFilter;
  /** Renders the search bar when true (default `true`). */
  searchable?: boolean;
  /** Search query matched against keyword and prompt. */
  searchQuery?: string;
  /** Ids of questions currently being saved (their controls are disabled). */
  savingIds?: readonly string[];
  /** Maximum prompt length allowed while editing. */
  maxPromptLength?: number;
  /** Message shown when there are no questions. */
  emptyMessage?: string;
  /** Message shown when no question matches the filter or search. */
  emptyFilterMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a loading bar when true. */
  loading?: boolean;
  /** Fires when a question's approval toggle changes. */
  onApprovalChange?: (questionId: string, approved: boolean) => void;
  /** Fires with the trimmed prompt when an edit is saved. */
  onPromptSave?: (questionId: string, prompt: string) => void;
  /** Fires when the approval filter changes. */
  onFilterChange?: (filter: MagicQuestionCurationFilter) => void;
  /** Fires when the search query changes. */
  onSearchChange?: (query: string) => void;
}

/** Public alias for `QuestionCurationPanelOrganismProps`. */
export type MagicQuestionCurationPanelProps = QuestionCurationPanelOrganismProps;
