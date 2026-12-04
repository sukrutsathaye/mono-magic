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
  ChipItem,
  ColorIntent,
  MagicQuizResultFilter,
  MagicQuizResultItem,
  MagicQuizResultKind,
  MagicSubjectiveGradeBand,
  QuizResultSummaryOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { QUIZ_RESULT_FILTERS } from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicCardActionsDirective,
  MagicCardComponent,
} from '../../molecules/card/card.component';

export type { MagicQuizResultFilter, MagicQuizResultItem, MagicQuizResultKind };

type QuizResultSummarySignalInputs = Omit<
  QuizResultSummaryOrganismProps,
  'onFilterChange' | 'onReviewSource' | 'onRetry' | 'onContinue'
>;

const FILTER_LABEL: Record<MagicQuizResultFilter, string> = {
  all: 'All',
  missed: 'Missed',
  correct: 'Correct',
};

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
 * Angular 22 Material 3 standalone implementation of `MagicQuizResultSummary` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicProgressIndicatorComponent`,
 * `MagicChipComponent` and `MagicButtonComponent` into the end-of-quiz
 * analysis: a score ring with pass/fail, then a filterable review of each
 * question with the learner's and expected answers (and similarity for
 * written answers), plus Retry and Continue actions.
 *
 * @example
 * ```html
 * <magic-quiz-result-summary
 *   [correctCount]="7"
 *   [totalCount]="10"
 *   [items]="review()"
 *   (retry)="restart()"
 *   (continued)="backToReader()"
 * />
 * ```
 */
@Component({
  selector: 'magic-quiz-result-summary',
  standalone: true,
  imports: [
    MatIcon,
    MagicButtonComponent,
    MagicCardActionsDirective,
    MagicCardComponent,
    MagicChipComponent,
    MagicProgressIndicatorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './quiz-result-summary.component.html',
  styleUrl: './quiz-result-summary.component.scss',
})
export class MagicQuizResultSummaryComponent
  implements SignalProps<QuizResultSummarySignalInputs>
{
  /** Id applied to the inner region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the inner region. */
  readonly testId = input<string>();
  /** Accessible name of the region. */
  readonly ariaLabel = input<string>();
  /** Optional heading. */
  readonly title = input<string>();
  /** Quiz kind; `subjective` shows similarity per item. */
  readonly kind = input<MagicQuizResultKind>('mcq');
  /** Number of correct answers. */
  readonly correctCount = input.required<number>();
  /** Number of questions. */
  readonly totalCount = input.required<number>();
  /** Pass mark in percent. */
  readonly passPercent = input<number>(60);
  /** Reviewed questions. */
  readonly items = input<readonly MagicQuizResultItem[]>([]);
  /** Controlled review filter. */
  readonly filter = input<MagicQuizResultFilter | undefined>(undefined);
  /** Initial review filter when uncontrolled. */
  readonly defaultFilter = input<MagicQuizResultFilter>('all');
  /** Renders the retry button. */
  readonly showRetry = input<boolean>(true);
  /** Renders the continue button. */
  readonly showContinue = input<boolean>(true);
  /** Retry button label. */
  readonly retryLabel = input<string>('Try again');
  /** Continue button label. */
  readonly continueLabel = input<string>('Back to reading');
  /** Label of the link on missed items that have a source paragraph. */
  readonly reviewSourceLabel = input<string>('Reread paragraph');
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(false);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Shows a loading state. */
  readonly loading = input<boolean>(false);

  /** Emits the review filter when it changes. */
  readonly filterChange = output<MagicQuizResultFilter>();
  /** Emits a missed item when its "reread" link is activated. */
  readonly reviewSource = output<MagicQuizResultItem>();
  /** Emits when retry is activated. */
  readonly retry = output<void>();
  /** Emits when continue is activated. */
  readonly continued = output<void>();

  private readonly internalFilter = signal<MagicQuizResultFilter | undefined>(undefined);

  /** Effective review filter. */
  readonly currentFilter = computed<MagicQuizResultFilter>(
    () => this.filter() ?? this.internalFilter() ?? this.defaultFilter(),
  );

  /** Score from 0 to 100, rounded. */
  readonly scorePercent = computed(() => {
    const total = this.totalCount();
    if (total <= 0) {
      return 0;
    }
    const correct = Math.min(Math.max(this.correctCount(), 0), total);
    return Math.round((correct / total) * 100);
  });

  /** True when the score meets the pass mark. */
  readonly passed = computed(() => this.totalCount() > 0 && this.scorePercent() >= this.passPercent());

  /** Number of missed items in the review. */
  readonly missedCount = computed(() => this.items().filter((item) => !item.isCorrect).length);

  /** Items matching the review filter. */
  readonly visibleItems = computed<readonly MagicQuizResultItem[]>(() => {
    const filter = this.currentFilter();
    return this.items().filter((item) =>
      filter === 'all' ? true : filter === 'correct' ? item.isCorrect : !item.isCorrect,
    );
  });

  protected readonly filterChips = computed<ChipItem[]>(() => {
    const total = this.items().length;
    const missed = this.missedCount();
    const counts: Record<MagicQuizResultFilter, number> = {
      all: total,
      missed,
      correct: total - missed,
    };
    return QUIZ_RESULT_FILTERS.map((filter) => ({
      id: filter,
      label: `${FILTER_LABEL[filter]} (${counts[filter]})`,
      selected: filter === this.currentFilter(),
      disabled: this.disabled(),
    }));
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-quiz-result-summary',
      `magic-quiz-result-summary--size-${this.size()}`,
      `magic-quiz-result-summary--color-${this.color()}`,
      `magic-quiz-result-summary--${this.passed() ? 'passed' : 'failed'}`,
      this.disabled() ? 'magic-quiz-result-summary--disabled' : '',
      this.loading() ? 'magic-quiz-result-summary--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Similarity as a whole percent, if known. */
  similarityPercent(item: MagicQuizResultItem): number | undefined {
    return item.similarity === undefined
      ? undefined
      : Math.round(Math.min(Math.max(item.similarity, 0), 1) * 100);
  }

  /** Grade band label, if any. */
  bandLabel(item: MagicQuizResultItem): string {
    return item.band ? BAND_LABEL[item.band] : '';
  }

  /** Grade band color, falling back to correctness. */
  bandColor(item: MagicQuizResultItem): ColorIntent {
    if (item.band) {
      return BAND_COLOR[item.band];
    }
    return item.isCorrect ? 'success' : 'error';
  }

  protected handleFilterChip(event: { chip: ChipItem; selected: boolean }): void {
    if (this.disabled()) {
      return;
    }
    const next = (event.selected ? event.chip.id : 'all') as MagicQuizResultFilter;
    if (this.filter() === undefined) {
      this.internalFilter.set(next);
    }
    this.filterChange.emit(next);
  }

  /** True when a missed item can link back to the paragraph it came from. */
  protected canReviewSource(item: MagicQuizResultItem): boolean {
    return !item.isCorrect && item.sourceParagraphIndex !== undefined;
  }

  protected handleReviewSource(item: MagicQuizResultItem): void {
    if (this.disabled() || this.loading()) {
      return;
    }
    this.reviewSource.emit(item);
  }

  protected handleRetry(): void {
    if (!this.disabled() && !this.loading()) {
      this.retry.emit();
    }
  }

  protected handleContinue(): void {
    if (!this.disabled() && !this.loading()) {
      this.continued.emit();
    }
  }
}
