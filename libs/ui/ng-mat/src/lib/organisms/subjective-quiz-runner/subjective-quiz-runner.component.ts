import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatInput } from '@angular/material/input';
import type {
  AtomicSize,
  ColorIntent,
  MagicSubjectiveGrade,
  MagicSubjectiveGradeBand,
  SubjectiveQuizRunnerOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAlertComponent } from '../../molecules/alert/alert.component';
import {
  MagicCardActionsDirective,
  MagicCardComponent,
} from '../../molecules/card/card.component';
import { MagicFormFieldComponent } from '../../molecules/form-field/form-field.component';

export type { MagicSubjectiveGrade, MagicSubjectiveGradeBand };

type SubjectiveQuizRunnerSignalInputs = Omit<
  SubjectiveQuizRunnerOrganismProps,
  'onAnswerChange' | 'onSubmit' | 'onNext' | 'onRetry'
>;

const BAND_LABEL: Record<MagicSubjectiveGradeBand, string> = {
  correct: 'Correct',
  'likely-ok': 'Mostly right',
  'likely-wrong': 'Needs work',
  wrong: 'Not quite',
};

const BAND_COLOR: Record<MagicSubjectiveGradeBand, ColorIntent> = {
  correct: 'success',
  'likely-ok': 'primary',
  'likely-wrong': 'warning',
  wrong: 'error',
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicSubjectiveQuizRunner` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicFormFieldComponent` (wrapping a
 * Material `textarea`, since the text-input atom is single-line),
 * `MagicProgressIndicatorComponent`, `MagicChipComponent`,
 * `MagicButtonComponent` and `MagicAlertComponent`. The learner writes an
 * answer and submits it; once `grade` is set the answer locks and the
 * similarity meter, grade band, reference answer and feedback appear.
 *
 * @example
 * ```html
 * <magic-subjective-quiz-runner
 *   prompt="What is an event horizon?"
 *   [grade]="grade()"
 *   (submitted)="gradeAnswer($event)"
 *   (next)="nextQuestion()"
 * />
 * ```
 */
@Component({
  selector: 'magic-subjective-quiz-runner',
  standalone: true,
  imports: [
    MatInput,
    MagicAlertComponent,
    MagicButtonComponent,
    MagicCardActionsDirective,
    MagicCardComponent,
    MagicChipComponent,
    MagicFormFieldComponent,
    MagicProgressIndicatorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './subjective-quiz-runner.component.html',
  styleUrl: './subjective-quiz-runner.component.scss',
})
export class MagicSubjectiveQuizRunnerComponent
  implements SignalProps<SubjectiveQuizRunnerSignalInputs>
{
  /** Id applied to the inner region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the region. */
  readonly testId = input<string>();
  /** Accessible name of the region. */
  readonly ariaLabel = input<string>();
  /** Optional heading. */
  readonly title = input<string>();
  /** One-based question number. */
  readonly questionNumber = input<number>();
  /** Total questions in the set. */
  readonly totalQuestions = input<number>();
  /** Question prompt. */
  readonly prompt = input<string>('');
  /** Keyword the question is about. */
  readonly keyword = input<string>();
  /** Controlled answer text. */
  readonly answer = input<string | undefined>(undefined);
  /** Answer field label. */
  readonly answerLabel = input<string>('Your answer');
  /** Answer field placeholder. */
  readonly answerPlaceholder = input<string>('Explain in your own words');
  /** Minimum trimmed length before submitting. */
  readonly minAnswerLength = input<number>(1);
  /** Maximum answer length. */
  readonly maxAnswerLength = input<number>();
  /** Grading result; locks the answer and shows the result. */
  readonly grade = input<MagicSubjectiveGrade | undefined>(undefined);
  /** Submit button label. */
  readonly submitLabel = input<string>('Check my answer');
  /** Next-question button label. */
  readonly nextLabel = input<string>('Next question');
  /** Try-again button label. */
  readonly retryLabel = input<string>('Try again');
  /** Renders the try-again button after grading. */
  readonly allowRetry = input<boolean>(true);
  /** Error message rendered in an alert. */
  readonly errorMessage = input<string>();
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(true);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Grading/loading state. */
  readonly loading = input<boolean>(false);

  /** Emits the answer text on every change. */
  readonly answerChange = output<string>();
  /** Emits the trimmed answer on submit. */
  readonly submitted = output<string>();
  /** Emits when the next-question button is activated. */
  readonly next = output<void>();
  /** Emits when the try-again button is activated. */
  readonly retry = output<void>();

  private readonly internalAnswer = signal('');

  /** Effective answer text (controlled overrides internal). */
  readonly currentAnswer = computed(() => this.answer() ?? this.internalAnswer());

  /** True once a grade is shown. */
  readonly graded = computed(() => this.grade() !== undefined);

  /** Similarity as a 0-100 percentage. */
  readonly similarityPercent = computed(() => {
    const score = this.grade()?.similarityScore ?? 0;
    return Math.round(Math.min(1, Math.max(0, score)) * 100);
  });

  /** Human label of the grade band. */
  readonly bandLabel = computed(() => {
    const band = this.grade()?.band;
    return band ? BAND_LABEL[band] : '';
  });

  /** Color of the grade band. */
  readonly bandColor = computed<ColorIntent>(() => {
    const band = this.grade()?.band;
    return band ? BAND_COLOR[band] : this.color();
  });

  /** Whether the answer can be submitted now. */
  readonly canSubmit = computed(
    () =>
      !this.disabled() &&
      !this.loading() &&
      !this.graded() &&
      this.currentAnswer().trim().length >= Math.max(1, this.minAnswerLength()),
  );

  protected readonly locked = computed(
    () => this.disabled() || this.loading() || this.graded(),
  );

  protected readonly subtitle = computed(() => {
    const n = this.questionNumber();
    const total = this.totalQuestions();
    if (n === undefined) {
      return undefined;
    }
    return total === undefined ? `Question ${n}` : `Question ${n} of ${total}`;
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-subjective-quiz-runner',
      `magic-subjective-quiz-runner--size-${this.size()}`,
      `magic-subjective-quiz-runner--color-${this.color()}`,
      this.graded() ? 'magic-subjective-quiz-runner--graded' : '',
      this.disabled() ? 'magic-subjective-quiz-runner--disabled' : '',
      this.loading() ? 'magic-subjective-quiz-runner--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected handleInput(event: Event): void {
    if (this.locked()) {
      return;
    }
    const value = (event.target as HTMLTextAreaElement).value;
    if (this.answer() === undefined) {
      this.internalAnswer.set(value);
    }
    this.answerChange.emit(value);
  }

  protected submit(): void {
    if (this.canSubmit()) {
      this.submitted.emit(this.currentAnswer().trim());
    }
  }

  protected goNext(): void {
    if (!this.disabled()) {
      this.next.emit();
    }
  }

  protected tryAgain(): void {
    if (this.disabled()) {
      return;
    }
    if (this.answer() === undefined) {
      this.internalAnswer.set('');
    }
    this.retry.emit();
  }
}
