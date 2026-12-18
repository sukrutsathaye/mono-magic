import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { MagicSubjectiveGradeBand } from './subjective-quiz-runner.interface.js';

/** Quiz kinds a result summary can describe. */
export const QUIZ_RESULT_KINDS = ['mcq', 'subjective'] as const;

/** Quiz kind union. */
export type MagicQuizResultKind = (typeof QUIZ_RESULT_KINDS)[number];

/** Review filters of `MagicQuizResultSummary`. */
export const QUIZ_RESULT_FILTERS = ['all', 'missed', 'correct'] as const;

/** Review filter union. */
export type MagicQuizResultFilter = (typeof QUIZ_RESULT_FILTERS)[number];

/** One reviewed question in a quiz result. */
export interface MagicQuizResultItem {
  /** Stable question id. */
  id: string;
  /** Question prompt. */
  prompt: string;
  /** True when the answer was counted as correct. */
  isCorrect: boolean;
  /** The learner's answer (option label or written text). */
  userAnswer?: string;
  /** The expected answer (correct option label or reference answer). */
  expectedAnswer?: string;
  /** Semantic similarity from 0 to 1 (subjective quizzes). */
  similarity?: number;
  /** Grade band (subjective quizzes). */
  band?: MagicSubjectiveGradeBand;
  /** Optional explanation or rubric feedback. */
  explanation?: string;
  /** Zero-based index of the paragraph the question came from, for a "reread" link. */
  sourceParagraphIndex?: number;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicQuizResultSummary` (Organism).
 *
 * Composes `Card`, `ProgressIndicator`, `Chip`, `Button` and a review list into
 * the end-of-quiz analysis: score, pass/fail, and a filterable per-question
 * review with the learner's and expected answers (plus similarity for written
 * answers).
 */
export interface QuizResultSummaryOrganismProps extends BaseOrganismProps {
  /** Optional heading. */
  title?: string;
  /** Quiz kind; `subjective` shows similarity per item. */
  kind?: MagicQuizResultKind;
  /** Number of correct answers. */
  correctCount: number;
  /** Number of questions. */
  totalCount: number;
  /** Pass mark in percent (default 60). */
  passPercent?: number;
  /** Reviewed questions. */
  items?: readonly MagicQuizResultItem[];
  /** Controlled review filter. */
  filter?: MagicQuizResultFilter;
  /** Initial review filter when uncontrolled (default `all`). */
  defaultFilter?: MagicQuizResultFilter;
  /** Renders the retry button (default `true`). */
  showRetry?: boolean;
  /** Renders the continue button (default `true`). */
  showContinue?: boolean;
  /** Retry button label. */
  retryLabel?: string;
  /** Continue button label. */
  continueLabel?: string;
  /** Label of the link on missed items that have a `sourceParagraphIndex` (default "Reread paragraph"). */
  reviewSourceLabel?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a loading state when true. */
  loading?: boolean;
  /** Fires when the review filter changes. */
  onFilterChange?: (filter: MagicQuizResultFilter) => void;
  /** Fires with a missed item when its "reread" link is activated. */
  onReviewSource?: (item: MagicQuizResultItem) => void;
  /** Fires when retry is activated. */
  onRetry?: () => void;
  /** Fires when continue is activated. */
  onContinue?: () => void;
}

/** Public alias for `QuizResultSummaryOrganismProps`. */
export type MagicQuizResultSummaryProps = QuizResultSummaryOrganismProps;
