import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  MagicQuizLaunchRequest,
  MagicStudyChapter,
  MagicStudyReaderReaderProps,
  StudyReaderTemplateProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicSliderComponent } from '../../atoms/slider/slider.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicCardComponent } from '../../molecules/card/card.component';
import { MagicChapterReaderComponent } from '../../organisms/chapter-reader/chapter-reader.component';

export type { MagicQuizLaunchRequest, MagicStudyChapter, MagicStudyReaderReaderProps };

type StudyReaderTemplateSignalInputs = Omit<
  StudyReaderTemplateProps,
  'onBack' | 'onChapterChange' | 'onMcqCountChange' | 'onStartQuiz' | 'onRetry'
>;

/**
 * Angular 22 Material 3 standalone implementation of `MagicStudyReaderTemplate` (Template).
 *
 * The study page: a back link, a chapter outline, `MagicChapterReaderComponent`
 * and a quiz launcher card (`MagicSliderComponent` for the MCQ question count,
 * then buttons for an MCQ or written quiz on the current chapter).
 *
 * @example
 * ```html
 * <magic-study-reader-template
 *   [reader]="reader()"
 *   [chapters]="outline()"
 *   [availableMcqCount]="8"
 *   (chapterChange)="go($event)"
 *   (startQuiz)="launch($event)"
 * />
 * ```
 */
@Component({
  selector: 'magic-study-reader-template',
  standalone: true,
  imports: [MagicButtonComponent, MagicCardComponent, MagicChapterReaderComponent, MagicSliderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './study-reader.component.html',
  styleUrl: './study-reader.component.scss',
})
export class MagicStudyReaderTemplateComponent
  implements SignalProps<StudyReaderTemplateSignalInputs>
{
  /** Id applied to the page (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the page. */
  readonly testId = input<string>();
  /** Accessible name of the page. */
  readonly ariaLabel = input<string>();
  /** Props forwarded to the chapter reader. */
  readonly reader = input.required<MagicStudyReaderReaderProps>();
  /** Chapter outline; hidden when empty. */
  readonly chapters = input<readonly MagicStudyChapter[]>([]);
  /** Back link label. */
  readonly backLabel = input<string>('Back to library');
  /** MCQ questions available for the current chapter. */
  readonly availableMcqCount = input<number>(0);
  /** Written questions available for the current chapter. */
  readonly availableSubjectiveCount = input<number>(0);
  /** Controlled MCQ question count. */
  readonly mcqCount = input<number | undefined>(undefined);
  /** Initial MCQ question count when uncontrolled. */
  readonly defaultMcqCount = input<number>(5);

  /** Emits when the back link is activated. */
  readonly back = output<void>();
  /** Emits the chapter index to show. */
  readonly chapterChange = output<number>();
  /** Emits the MCQ question count when it changes. */
  readonly mcqCountChange = output<number>();
  /** Emits the launch request when a quiz is started. */
  readonly startQuiz = output<MagicQuizLaunchRequest>();
  /** Emits when the reader's retry is activated. */
  readonly retry = output<void>();

  private readonly internalMcqCount = signal<number | undefined>(undefined);

  /** Effective MCQ question count, clamped to 1..available. */
  readonly currentMcqCount = computed(() => {
    const max = this.availableMcqCount();
    if (max <= 0) {
      return 0;
    }
    const requested = this.mcqCount() ?? this.internalMcqCount() ?? this.defaultMcqCount();
    return Math.min(Math.max(Math.round(requested), 1), max);
  });

  /** True while the reader is busy or disabled. */
  readonly locked = computed(() => Boolean(this.reader().disabled) || Boolean(this.reader().loading));

  protected readonly hostClasses = computed(() =>
    [
      'magic-study-reader-template',
      this.chapters().length > 0 ? 'magic-study-reader-template--with-outline' : '',
      this.locked() ? 'magic-study-reader-template--locked' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected handleChapter(index: number): void {
    if (this.locked() || index === this.reader().chapterIndex) {
      return;
    }
    this.chapterChange.emit(index);
  }

  protected handleMcqCount(value: number): void {
    if (this.mcqCount() === undefined) {
      this.internalMcqCount.set(value);
    }
    this.mcqCountChange.emit(this.currentMcqCount());
  }

  protected launch(kind: MagicQuizLaunchRequest['kind']): void {
    const available = kind === 'mcq' ? this.availableMcqCount() : this.availableSubjectiveCount();
    if (this.locked() || available <= 0) {
      return;
    }
    const chapterIndex = this.reader().chapterIndex;
    this.startQuiz.emit(
      kind === 'mcq'
        ? { kind, chapterIndex, questionCount: this.currentMcqCount() }
        : { kind, chapterIndex },
    );
  }
}
