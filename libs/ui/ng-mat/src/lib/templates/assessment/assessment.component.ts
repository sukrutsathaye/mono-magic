import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type {
  AssessmentTemplateProps,
  MagicAssessmentMcqProps,
  MagicAssessmentMode,
  MagicAssessmentResultProps,
  MagicAssessmentSubjectiveProps,
  MagicMcqAnswers,
  MagicQuizResultFilter,
  MagicQuizResultItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicMcqQuizRunnerComponent } from '../../organisms/mcq-quiz-runner/mcq-quiz-runner.component';
import { MagicQuizResultSummaryComponent } from '../../organisms/quiz-result-summary/quiz-result-summary.component';
import { MagicSubjectiveQuizRunnerComponent } from '../../organisms/subjective-quiz-runner/subjective-quiz-runner.component';

export type {
  MagicAssessmentMcqProps,
  MagicAssessmentMode,
  MagicAssessmentResultProps,
  MagicAssessmentSubjectiveProps,
};

type AssessmentTemplateSignalInputs = Omit<
  AssessmentTemplateProps,
  | 'onBack'
  | 'onMcqAnswerChange'
  | 'onMcqQuestionChange'
  | 'onMcqSubmit'
  | 'onMcqFinish'
  | 'onSubjectiveAnswerChange'
  | 'onSubjectiveSubmit'
  | 'onSubjectiveNext'
  | 'onSubjectiveRetry'
  | 'onResultFilterChange'
  | 'onResultReviewSource'
  | 'onResultRetry'
  | 'onResultContinue'
>;

/**
 * Angular 22 Material 3 standalone implementation of `MagicAssessmentTemplate` (Template).
 *
 * The quiz page: a header with a back link, topic and chapter, then
 * `MagicMcqQuizRunnerComponent`, `MagicSubjectiveQuizRunnerComponent` or
 * `MagicQuizResultSummaryComponent` depending on `mode`. Organism outputs
 * are re-emitted with `mcq*`, `subjective*` and `result*` prefixes.
 *
 * @example
 * ```html
 * <magic-assessment-template
 *   topicTitle="Black Hole"
 *   chapterLabel="Chapter 2 quiz"
 *   [mode]="mode()"
 *   [mcq]="{ questions: questions(), feedback: feedback() }"
 *   [result]="result()"
 *   (mcqSubmitted)="grade($event)"
 * />
 * ```
 */
@Component({
  selector: 'magic-assessment-template',
  standalone: true,
  imports: [
    MagicButtonComponent,
    MagicMcqQuizRunnerComponent,
    MagicQuizResultSummaryComponent,
    MagicSubjectiveQuizRunnerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './assessment.component.html',
  styleUrl: './assessment.component.scss',
})
export class MagicAssessmentTemplateComponent
  implements SignalProps<AssessmentTemplateSignalInputs>
{
  /** Id applied to the page (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the page. */
  readonly testId = input<string>();
  /** Accessible name of the main region. */
  readonly ariaLabel = input<string>();
  /** Topic title shown in the header. */
  readonly topicTitle = input.required<string>();
  /** Chapter or quiz label under the topic. */
  readonly chapterLabel = input<string>();
  /** Back link label. */
  readonly backLabel = input<string>('Back to reading');
  /** Which view to show. */
  readonly mode = input.required<MagicAssessmentMode>();
  /** MCQ runner props. */
  readonly mcq = input<MagicAssessmentMcqProps>({ questions: [] });
  /** Written-answer runner props. */
  readonly subjective = input<MagicAssessmentSubjectiveProps>({ prompt: '' });
  /** Result summary props. */
  readonly result = input<MagicAssessmentResultProps>({ correctCount: 0, totalCount: 0 });

  /** Emits when the back link is activated. */
  readonly back = output<void>();
  /** Emits `{ questionId, optionId }` when an MCQ option is chosen. */
  readonly mcqAnswerChange = output<{ questionId: string; optionId: string }>();
  /** Emits the MCQ question index. */
  readonly mcqQuestionChange = output<number>();
  /** Emits the MCQ answers on submit. */
  readonly mcqSubmitted = output<MagicMcqAnswers>();
  /** Emits when the MCQ review is finished. */
  readonly mcqFinished = output<void>();
  /** Emits the written answer as it changes. */
  readonly subjectiveAnswerChange = output<string>();
  /** Emits the trimmed written answer on submit. */
  readonly subjectiveSubmitted = output<string>();
  /** Emits when moving to the next written question. */
  readonly subjectiveNext = output<void>();
  /** Emits when retrying a written question. */
  readonly subjectiveRetry = output<void>();
  /** Emits the result review filter. */
  readonly resultFilterChange = output<MagicQuizResultFilter>();
  /** Emits a missed result item when its "reread" link is activated. */
  readonly resultReviewSource = output<MagicQuizResultItem>();
  /** Emits when the quiz is retried from the result. */
  readonly resultRetry = output<void>();
  /** Emits when continuing from the result. */
  readonly resultContinue = output<void>();

  /** Accessible name of the main region. */
  readonly regionLabel = computed(() => {
    const label = this.ariaLabel();
    if (label) {
      return label;
    }
    return this.mode() === 'result' ? `${this.topicTitle()} results` : `${this.topicTitle()} quiz`;
  });

  protected readonly hostClasses = computed(() =>
    ['magic-assessment-template', `magic-assessment-template--mode-${this.mode()}`].join(' '),
  );
}
