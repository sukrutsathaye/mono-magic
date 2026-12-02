import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** One answer option of a multiple-choice question. */
export interface MagicMcqOption {
  /** Stable option identifier emitted when chosen. */
  id: string;
  /** Visible option text. */
  label: string;
}

/** One multiple-choice question rendered by `MagicMcqQuizRunner`. */
export interface MagicMcqQuestion {
  /** Stable question identifier. */
  id: string;
  /** Question prompt (e.g., a sentence with the keyword blanked out). */
  prompt: string;
  /** Answer options in display order. */
  options: readonly MagicMcqOption[];
  /** Optional context caption (e.g., `'From paragraph 12'`). */
  contextLabel?: string;
}

/** Graded result for one question, shown in review mode. */
export interface MagicMcqFeedback {
  /** Question the feedback belongs to. */
  questionId: string;
  /** Option that was correct. */
  correctOptionId: string;
  /** True when the learner chose the correct option. */
  isCorrect: boolean;
  /** Optional explanation shown under the options. */
  explanation?: string;
}

/** Map of question id to chosen option id. */
export type MagicMcqAnswers = Readonly<Record<string, string>>;

/**
 * Framework-agnostic Atomic Design contract for `MagicMcqQuizRunner` (Organism).
 *
 * Composes `Card`, `RadioButton`, `ProgressIndicator`, `Chip`, `Button` and
 * `Alert` into a one-question-at-a-time multiple-choice quiz. The learner
 * answers every question, submits once, and then reviews each question with
 * correct/incorrect feedback and explanations (when `feedback` is set).
 */
export interface McqQuizRunnerOrganismProps extends BaseOrganismProps {
  /** Optional heading (e.g., topic and chapter). */
  title?: string;
  /** Questions in display order. */
  questions: readonly MagicMcqQuestion[];
  /** Controlled zero-based index of the question on screen. */
  questionIndex?: number;
  /** Initial question index when uncontrolled (default `0`). */
  defaultQuestionIndex?: number;
  /** Controlled answers; uncontrolled answers are kept internally when omitted. */
  answers?: MagicMcqAnswers;
  /** Graded results; when set the runner switches to read-only review mode. */
  feedback?: readonly MagicMcqFeedback[];
  /** Allows submitting before every question is answered (default `false`). */
  allowPartialSubmit?: boolean;
  /** Renders the answered-count progress bar when true (default `true`). */
  showProgress?: boolean;
  /** Label of the submit button. */
  submitLabel?: string;
  /** Label of the finish button shown in review mode. */
  finishLabel?: string;
  /** Label of the previous-question button. */
  previousLabel?: string;
  /** Label of the next-question button. */
  nextLabel?: string;
  /** Error message rendered in an `Alert` (e.g., submission failed). */
  errorMessage?: string;
  /** Message shown when there are no questions. */
  emptyMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent for progress and actions. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a submitting/loading state and blocks input when true. */
  loading?: boolean;
  /** Fires when the learner picks an option. */
  onAnswerChange?: (questionId: string, optionId: string) => void;
  /** Fires with the requested question index on navigation. */
  onQuestionChange?: (questionIndex: number) => void;
  /** Fires with every answer when the quiz is submitted. */
  onSubmit?: (answers: MagicMcqAnswers) => void;
  /** Fires when the finish button is activated in review mode. */
  onFinish?: () => void;
}

/** Public alias for `McqQuizRunnerOrganismProps`. */
export type MagicMcqQuizRunnerProps = McqQuizRunnerOrganismProps;
