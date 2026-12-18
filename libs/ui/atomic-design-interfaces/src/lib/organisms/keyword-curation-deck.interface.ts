import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** Decisions a teacher can make about a keyword. */
export const KEYWORD_DECISIONS = ['approved', 'rejected'] as const;

/** Keyword decision union (`'approved' | 'rejected'`). */
export type MagicKeywordDecision = (typeof KEYWORD_DECISIONS)[number];

/** One extracted keyword awaiting (or holding) a teacher decision. */
export interface MagicCurationKeyword {
  /** Stable keyword identifier. */
  id: string;
  /** Keyword or key phrase. */
  term: string;
  /** Optional sentence showing the keyword in context. */
  contextSnippet?: string;
  /** Optional number of occurrences in the topic. */
  frequency?: number;
  /** Optional short tags (e.g., `'person'`, `'NN NN'`). */
  tags?: readonly string[];
  /** Current decision; `undefined` while pending. */
  decision?: MagicKeywordDecision;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicKeywordCurationDeck` (Organism).
 *
 * Composes `Card`, `ProgressIndicator`, `Chip` and `Button` into a one-card-at-a-time
 * review deck: the teacher approves or rejects each extracted keyword, sees
 * approved/rejected/pending counters, and can resume from the first pending card.
 */
export interface KeywordCurationDeckOrganismProps extends BaseOrganismProps {
  /** Topic title shown as the deck heading. */
  topicTitle: string;
  /** Keywords in review order. */
  keywords: readonly MagicCurationKeyword[];
  /** Controlled zero-based index of the card on screen. */
  currentIndex?: number;
  /** Initial index when uncontrolled (defaults to the first pending keyword). */
  defaultIndex?: number;
  /** Advances to the next pending keyword after a decision when true (default `true`). */
  autoAdvance?: boolean;
  /** Renders the context snippet when true (default `true`). */
  showContext?: boolean;
  /** Highlights the keyword inside its context snippet when true (default `true`). */
  highlightInContext?: boolean;
  /** Label of the approve button. */
  approveLabel?: string;
  /** Label of the reject button. */
  rejectLabel?: string;
  /** Message shown when every keyword has a decision. */
  completeMessage?: string;
  /** Message shown when there are no keywords. */
  emptyMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent for progress and accents. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a saving/loading state and blocks decisions when true. */
  loading?: boolean;
  /** Fires when the teacher approves or rejects a keyword. */
  onDecision?: (keywordId: string, decision: MagicKeywordDecision) => void;
  /** Fires with the requested index on navigation. */
  onIndexChange?: (index: number) => void;
  /** Fires when the finish button is activated once every keyword is decided. */
  onFinish?: () => void;
}

/** Public alias for `KeywordCurationDeckOrganismProps`. */
export type MagicKeywordCurationDeckProps = KeywordCurationDeckOrganismProps;
