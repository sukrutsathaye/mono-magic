import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/**
 * Grade bands returned by semantic grading, from best to worst.
 *
 * - `correct`: the answer clearly matches the reference.
 * - `likely-ok`: close enough to count, worth a second look.
 * - `likely-wrong`: probably misses the key idea.
 * - `wrong`: does not match the reference.
 */
export const SUBJECTIVE_GRADE_BANDS = [
  'correct',
  'likely-ok',
  'likely-wrong',
  'wrong',
] as const;

/** Grade band union. */
export type MagicSubjectiveGradeBand = (typeof SUBJECTIVE_GRADE_BANDS)[number];

/** Grading result for one written answer. */
export interface MagicSubjectiveGrade {
  /** Similarity between the answer and the reference, from 0 to 1. */
  similarityScore: number;
  /** Grade band derived from the score. */
  band: MagicSubjectiveGradeBand;
  /** Reference answer to compare against. */
  referenceAnswer: string;
  /** Optional feedback text (e.g., from an LLM rubric). */
  feedback?: string;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicSubjectiveQuizRunner` (Organism).
 *
 * Composes `Card`, `FormField`, `ProgressIndicator`, `Chip`, `Button` and
 * `Alert` into a written-answer question: the learner types an answer, submits
 * it for semantic grading, and sees a similarity meter, grade band, reference
 * answer and feedback.
 */
export interface SubjectiveQuizRunnerOrganismProps extends BaseOrganismProps {
  /** Optional heading (e.g., topic title). */
  title?: string;
  /** One-based number of the question on screen. */
  questionNumber?: number;
  /** Total questions in the set. */
  totalQuestions?: number;
  /** Question prompt (e.g., `'What is an event horizon?'`). */
  prompt: string;
  /** Optional keyword the question is about, shown as a chip. */
  keyword?: string;
  /** Controlled answer text; uncontrolled text is kept internally when omitted. */
  answer?: string;
  /** Answer field label. */
  answerLabel?: string;
  /** Answer field placeholder. */
  answerPlaceholder?: string;
  /** Minimum trimmed characters before submitting is allowed (default `1`). */
  minAnswerLength?: number;
  /** Maximum answer length. */
  maxAnswerLength?: number;
  /** Grading result; when set the answer is locked and the result is shown. */
  grade?: MagicSubjectiveGrade;
  /** Label of the submit button. */
  submitLabel?: string;
  /** Label of the next-question button shown after grading. */
  nextLabel?: string;
  /** Label of the try-again button shown after grading. */
  retryLabel?: string;
  /** Renders the try-again button after grading when true (default `true`). */
  allowRetry?: boolean;
  /** Error message rendered in an `Alert` (e.g., grading failed). */
  errorMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent for actions. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a grading/loading state and blocks input when true. */
  loading?: boolean;
  /** Fires whenever the answer text changes. */
  onAnswerChange?: (answer: string) => void;
  /** Fires with the trimmed answer when submitted. */
  onSubmit?: (answer: string) => void;
  /** Fires when the next-question button is activated. */
  onNext?: () => void;
  /** Fires when the try-again button is activated. */
  onRetry?: () => void;
}

/** Public alias for `SubjectiveQuizRunnerOrganismProps`. */
export type MagicSubjectiveQuizRunnerProps = SubjectiveQuizRunnerOrganismProps;
