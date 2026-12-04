import type { BaseTemplateProps } from '../common/atomic.interface.js';
import type {
  MagicMcqAnswers,
  McqQuizRunnerOrganismProps,
} from '../organisms/mcq-quiz-runner.interface.js';
import type {
  MagicQuizResultFilter,
  MagicQuizResultItem,
  QuizResultSummaryOrganismProps,
} from '../organisms/quiz-result-summary.interface.js';
import type { SubjectiveQuizRunnerOrganismProps } from '../organisms/subjective-quiz-runner.interface.js';

/** Views of `MagicAssessmentTemplate`. */
export const ASSESSMENT_MODES = ['mcq', 'subjective', 'result'] as const;

/** Assessment view union. */
export type MagicAssessmentMode = (typeof ASSESSMENT_MODES)[number];

type ForwardedBase = 'id' | 'testId' | 'ariaLabel';

/** MCQ runner props the template forwards (callbacks are template-level). */
export type MagicAssessmentMcqProps = Omit<
  McqQuizRunnerOrganismProps,
  ForwardedBase | 'onAnswerChange' | 'onQuestionChange' | 'onSubmit' | 'onFinish'
>;

/** Written-answer runner props the template forwards (callbacks are template-level). */
export type MagicAssessmentSubjectiveProps = Omit<
  SubjectiveQuizRunnerOrganismProps,
  ForwardedBase | 'onAnswerChange' | 'onSubmit' | 'onNext' | 'onRetry'
>;

/** Result summary props the template forwards (callbacks are template-level). */
export type MagicAssessmentResultProps = Omit<
  QuizResultSummaryOrganismProps,
  ForwardedBase | 'onFilterChange' | 'onReviewSource' | 'onRetry' | 'onContinue'
>;

/**
 * Framework-agnostic Atomic Design contract for `MagicAssessmentTemplate` (Template).
 *
 * The quiz page: a header with a back link, topic and chapter, then one of
 * `McqQuizRunner`, `SubjectiveQuizRunner` or `QuizResultSummary` by `mode`.
 */
export interface AssessmentTemplateProps extends BaseTemplateProps {
  /** Topic title shown in the header. */
  topicTitle: string;
  /** Chapter or quiz label shown under the topic. */
  chapterLabel?: string;
  /** Back link label (default "Back to reading"). */
  backLabel?: string;
  /** Which view to show. */
  mode: MagicAssessmentMode;
  /** MCQ runner props (used in `mcq` mode). */
  mcq?: MagicAssessmentMcqProps;
  /** Written-answer runner props (used in `subjective` mode). */
  subjective?: MagicAssessmentSubjectiveProps;
  /** Result summary props (used in `result` mode). */
  result?: MagicAssessmentResultProps;
  /** Fires when the back link is activated. */
  onBack?: () => void;
  /** Fires when an MCQ option is chosen. */
  onMcqAnswerChange?: (questionId: string, optionId: string) => void;
  /** Fires when the MCQ question changes. */
  onMcqQuestionChange?: (questionIndex: number) => void;
  /** Fires when the MCQ answers are submitted. */
  onMcqSubmit?: (answers: MagicMcqAnswers) => void;
  /** Fires when the MCQ review is finished. */
  onMcqFinish?: () => void;
  /** Fires when the written answer changes. */
  onSubjectiveAnswerChange?: (answer: string) => void;
  /** Fires when a written answer is submitted. */
  onSubjectiveSubmit?: (answer: string) => void;
  /** Fires when moving to the next written question. */
  onSubjectiveNext?: () => void;
  /** Fires when retrying a written question. */
  onSubjectiveRetry?: () => void;
  /** Fires when the result review filter changes. */
  onResultFilterChange?: (filter: MagicQuizResultFilter) => void;
  /** Fires with a missed item when its "reread" link is activated. */
  onResultReviewSource?: (item: MagicQuizResultItem) => void;
  /** Fires when the quiz is retried from the result. */
  onResultRetry?: () => void;
  /** Fires when continuing from the result. */
  onResultContinue?: () => void;
}

/** Public alias for `AssessmentTemplateProps`. */
export type MagicAssessmentTemplateProps = AssessmentTemplateProps;
