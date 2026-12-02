import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import type {
  AtomicSize,
  ColorIntent,
  MagicMcqAnswers,
  MagicMcqFeedback,
  MagicMcqOption,
  MagicMcqQuestion,
  McqQuizRunnerOrganismProps,
  RadioOption,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import { MagicRadioButtonComponent } from '../../atoms/radio-button/radio-button.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAlertComponent } from '../../molecules/alert/alert.component';
import {
  MagicCardActionsDirective,
  MagicCardComponent,
} from '../../molecules/card/card.component';

export type { MagicMcqAnswers, MagicMcqFeedback, MagicMcqOption, MagicMcqQuestion };

type McqQuizRunnerSignalInputs = Omit<
  McqQuizRunnerOrganismProps,
  'onAnswerChange' | 'onQuestionChange' | 'onSubmit' | 'onFinish'
>;

/** Review state of one option once feedback is shown. */
export type McqOptionReviewState = 'correct' | 'incorrect' | 'neutral';

/**
 * Angular 22 Material 3 standalone implementation of `MagicMcqQuizRunner` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicRadioButtonComponent`,
 * `MagicProgressIndicatorComponent`, `MagicChipComponent`, `MagicButtonComponent`
 * and `MagicAlertComponent` into a one-question-at-a-time multiple-choice quiz.
 * Learners answer, navigate with Previous/Next, and submit once; when
 * `feedback` is set the runner turns read-only and marks each option.
 *
 * @example
 * ```html
 * <magic-mcq-quiz-runner
 *   [questions]="questions()"
 *   [feedback]="result()?.feedback"
 *   (submitted)="grade($event)"
 * />
 * ```
 */
@Component({
  selector: 'magic-mcq-quiz-runner',
  standalone: true,
  imports: [
    MatIcon,
    MagicAlertComponent,
    MagicButtonComponent,
    MagicCardActionsDirective,
    MagicCardComponent,
    MagicChipComponent,
    MagicProgressIndicatorComponent,
    MagicRadioButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './mcq-quiz-runner.component.html',
  styleUrl: './mcq-quiz-runner.component.scss',
})
export class MagicMcqQuizRunnerComponent
  implements SignalProps<McqQuizRunnerSignalInputs>
{
  /** Id applied to the inner quiz region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the quiz region. */
  readonly testId = input<string>();
  /** Accessible name of the quiz region. */
  readonly ariaLabel = input<string>();
  /** Optional heading. */
  readonly title = input<string>();
  /** Questions in display order. */
  readonly questions = input<readonly MagicMcqQuestion[]>([]);
  /** Controlled question index. */
  readonly questionIndex = input<number | undefined>(undefined);
  /** Initial question index when uncontrolled. */
  readonly defaultQuestionIndex = input<number>(0);
  /** Controlled answers. */
  readonly answers = input<MagicMcqAnswers | undefined>(undefined);
  /** Graded results; switches the runner to review mode. */
  readonly feedback = input<readonly MagicMcqFeedback[] | undefined>(undefined);
  /** Allows submitting before every question is answered. */
  readonly allowPartialSubmit = input<boolean>(false);
  /** Renders the answered-count progress bar. */
  readonly showProgress = input<boolean>(true);
  /** Submit button label. */
  readonly submitLabel = input<string>('Submit answers');
  /** Finish button label (review mode). */
  readonly finishLabel = input<string>('Done');
  /** Previous-question button label. */
  readonly previousLabel = input<string>('Previous');
  /** Next-question button label. */
  readonly nextLabel = input<string>('Next');
  /** Error message rendered in an alert. */
  readonly errorMessage = input<string>();
  /** Message shown when there are no questions. */
  readonly emptyMessage = input<string>('No questions are available yet.');
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(true);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Submitting/loading state. */
  readonly loading = input<boolean>(false);

  /** Emits `{ questionId, optionId }` when an option is picked. */
  readonly answerChange = output<{ questionId: string; optionId: string }>();
  /** Emits the requested question index on navigation. */
  readonly questionChange = output<number>();
  /** Emits every answer when the quiz is submitted. */
  readonly submitted = output<MagicMcqAnswers>();
  /** Emits when the finish button is activated in review mode. */
  readonly finished = output<void>();

  private readonly internalIndex = signal<number | undefined>(undefined);
  private readonly internalAnswers = signal<MagicMcqAnswers>({});

  /** Effective answers (controlled overrides internal). */
  readonly currentAnswers = computed<MagicMcqAnswers>(
    () => this.answers() ?? this.internalAnswers(),
  );

  /** Effective question index, clamped to the question list. */
  readonly currentIndex = computed(() => {
    const raw =
      this.questionIndex() ?? this.internalIndex() ?? this.defaultQuestionIndex();
    const last = Math.max(0, this.questions().length - 1);
    return Math.min(Math.max(0, raw), last);
  });

  /** Question on screen, if any. */
  readonly currentQuestion = computed<MagicMcqQuestion | undefined>(
    () => this.questions()[this.currentIndex()],
  );

  /** True once graded feedback is available. */
  readonly reviewMode = computed(() => this.feedback() !== undefined);

  /** Number of questions with an answer. */
  readonly answeredCount = computed(
    () =>
      this.questions().filter((q) => this.currentAnswers()[q.id] !== undefined)
        .length,
  );

  /** Number of correct answers in review mode. */
  readonly correctCount = computed(
    () => (this.feedback() ?? []).filter((f) => f.isCorrect).length,
  );

  /** Score percentage in review mode. */
  readonly scorePercent = computed(() => {
    const total = this.questions().length;
    return total === 0 ? 0 : Math.round((this.correctCount() / total) * 100);
  });

  /** Progress bar value: answered share, or score share in review mode. */
  readonly progressPercent = computed(() => {
    const total = this.questions().length;
    if (total === 0) {
      return 0;
    }
    return this.reviewMode()
      ? this.scorePercent()
      : Math.round((this.answeredCount() / total) * 100);
  });

  /** Whether the quiz can be submitted now. */
  readonly canSubmit = computed(
    () =>
      !this.disabled() &&
      !this.loading() &&
      !this.reviewMode() &&
      this.questions().length > 0 &&
      (this.allowPartialSubmit()
        ? this.answeredCount() > 0
        : this.answeredCount() === this.questions().length),
  );

  /** Feedback for the question on screen. */
  readonly currentFeedback = computed<MagicMcqFeedback | undefined>(() => {
    const question = this.currentQuestion();
    return question
      ? this.feedback()?.find((f) => f.questionId === question.id)
      : undefined;
  });

  protected readonly radioOptions = computed<RadioOption[]>(() =>
    (this.currentQuestion()?.options ?? []).map((option) => ({
      value: option.id,
      label: option.label,
    })),
  );

  protected readonly locked = computed(
    () => this.disabled() || this.loading() || this.reviewMode(),
  );

  protected readonly hostClasses = computed(() =>
    [
      'magic-mcq-quiz-runner',
      `magic-mcq-quiz-runner--size-${this.size()}`,
      `magic-mcq-quiz-runner--color-${this.color()}`,
      this.reviewMode() ? 'magic-mcq-quiz-runner--review' : '',
      this.disabled() ? 'magic-mcq-quiz-runner--disabled' : '',
      this.loading() ? 'magic-mcq-quiz-runner--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Review state of `option` for the question on screen. */
  optionState(option: MagicMcqOption): McqOptionReviewState {
    const feedback = this.currentFeedback();
    const question = this.currentQuestion();
    if (!feedback || !question) {
      return 'neutral';
    }
    if (option.id === feedback.correctOptionId) {
      return 'correct';
    }
    return this.currentAnswers()[question.id] === option.id
      ? 'incorrect'
      : 'neutral';
  }

  protected selectOption(optionId: string | undefined): void {
    const question = this.currentQuestion();
    if (!question || optionId === undefined || this.locked()) {
      return;
    }
    if (this.answers() === undefined) {
      this.internalAnswers.update((current) => ({
        ...current,
        [question.id]: optionId,
      }));
    }
    this.answerChange.emit({ questionId: question.id, optionId });
  }

  protected goTo(index: number): void {
    if (this.disabled() || index < 0 || index >= this.questions().length) {
      return;
    }
    if (this.questionIndex() === undefined) {
      this.internalIndex.set(index);
    }
    this.questionChange.emit(index);
  }

  protected submit(): void {
    if (this.canSubmit()) {
      this.submitted.emit(this.currentAnswers());
    }
  }

  protected finish(): void {
    if (!this.disabled()) {
      this.finished.emit();
    }
  }
}
