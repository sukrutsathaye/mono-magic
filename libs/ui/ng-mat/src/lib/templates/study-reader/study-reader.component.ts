import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type {
  MagicQuizLaunchRequest,
  MagicStudyChapter,
  MagicStudyProgress,
  MagicStudyReaderReaderProps,
  StudyReaderTemplateProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicSliderComponent } from '../../atoms/slider/slider.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicCardComponent } from '../../molecules/card/card.component';
import { MagicDialogActionsDirective, MagicDialogComponent } from '../../molecules/dialog/dialog.component';
import { MagicChapterReaderComponent } from '../../organisms/chapter-reader/chapter-reader.component';

export type { MagicQuizLaunchRequest, MagicStudyChapter, MagicStudyProgress, MagicStudyReaderReaderProps };

type StudyReaderTemplateSignalInputs = Omit<
  StudyReaderTemplateProps,
  | 'onBack'
  | 'onChapterChange'
  | 'onMcqCountChange'
  | 'onStartQuiz'
  | 'onOutlineCollapsedChange'
  | 'onLauncherOpenChange'
  | 'onQuizPromptDismiss'
  | 'onRetry'
>;

/**
 * Angular 22 Material 3 standalone implementation of `MagicStudyReaderTemplate` (Template).
 *
 * The study page: a back link with the learner's progress, a collapsible
 * chapter outline, `MagicChapterReaderComponent` and a "Practice" button that
 * expands into a quiz launcher card (`MagicSliderComponent` for the MCQ
 * question count, then buttons for an MCQ or written quiz). When the host sets
 * `quizPromptOpen`, the same launcher appears in a `MagicDialogComponent`
 * (the end-of-chapter quiz prompt).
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
  imports: [
    MagicButtonComponent,
    MagicCardComponent,
    MagicChapterReaderComponent,
    MagicDialogActionsDirective,
    MagicDialogComponent,
    MagicSliderComponent,
    NgTemplateOutlet,
  ],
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
  /** Initial MCQ question count when uncontrolled (default: every available question). */
  readonly defaultMcqCount = input<number | undefined>(undefined);
  /** Learner progress in the topic; hidden when omitted. */
  readonly progress = input<MagicStudyProgress | undefined>(undefined);
  /** Controlled outline collapsed state. */
  readonly outlineCollapsed = input<boolean | undefined>(undefined);
  /** Initial outline collapsed state when uncontrolled. */
  readonly defaultOutlineCollapsed = input<boolean>(false);
  /** Controlled launcher card open state. */
  readonly launcherOpen = input<boolean | undefined>(undefined);
  /** Initial launcher card open state when uncontrolled. */
  readonly defaultLauncherOpen = input<boolean>(false);
  /** Opens the end-of-chapter quiz prompt dialog when true. */
  readonly quizPromptOpen = input<boolean>(false);
  /** Label of the prompt's dismiss button. */
  readonly quizPromptDismissLabel = input<string>('Keep reading');

  /** Emits when the back link is activated. */
  readonly back = output<void>();
  /** Emits the chapter index to show. */
  readonly chapterChange = output<number>();
  /** Emits the MCQ question count when it changes. */
  readonly mcqCountChange = output<number>();
  /** Emits the launch request when a quiz is started. */
  readonly startQuiz = output<MagicQuizLaunchRequest>();
  /** Emits the new collapsed state when the outline toggle is activated. */
  readonly outlineCollapsedChange = output<boolean>();
  /** Emits the new open state when the launcher is opened or closed. */
  readonly launcherOpenChange = output<boolean>();
  /** Emits when the quiz prompt is dismissed without starting a quiz. */
  readonly quizPromptDismiss = output<void>();
  /** Emits when the reader's retry is activated. */
  readonly retry = output<void>();

  private readonly internalMcqCount = signal<number | undefined>(undefined);
  private readonly internalOutlineCollapsed = signal<boolean | undefined>(undefined);
  private readonly internalLauncherOpen = signal<boolean | undefined>(undefined);

  /** Effective outline collapsed state. */
  readonly isOutlineCollapsed = computed(
    () => this.outlineCollapsed() ?? this.internalOutlineCollapsed() ?? this.defaultOutlineCollapsed(),
  );

  /** Effective launcher open state. */
  readonly isLauncherOpen = computed(
    () => this.launcherOpen() ?? this.internalLauncherOpen() ?? this.defaultLauncherOpen(),
  );

  /** True once every chapter of the topic is completed. */
  readonly topicComplete = computed(() => {
    const progress = this.progress();
    return Boolean(progress && progress.totalChapters > 0 && progress.chaptersCompleted >= progress.totalChapters);
  });

  /** One-line progress summary, e.g. "3 of 7 chapters · Score 80%". */
  readonly progressLabel = computed(() => {
    const progress = this.progress();
    if (!progress) {
      return '';
    }
    const total = progress.totalChapters;
    const chapters = `${Math.min(progress.chaptersCompleted, total)} of ${total} chapter${total === 1 ? '' : 's'}`;
    return progress.scorePercent === undefined ? chapters : `${chapters} · Score ${Math.round(progress.scorePercent)}%`;
  });

  /** Effective MCQ question count, clamped to 1..available. */
  readonly currentMcqCount = computed(() => {
    const max = this.availableMcqCount();
    if (max <= 0) {
      return 0;
    }
    const requested = this.mcqCount() ?? this.internalMcqCount() ?? this.defaultMcqCount() ?? max;
    return Math.min(Math.max(Math.round(requested), 1), max);
  });

  /** True while the reader is busy or disabled. */
  readonly locked = computed(() => Boolean(this.reader().disabled) || Boolean(this.reader().loading));

  protected readonly hostClasses = computed(() =>
    [
      'magic-study-reader-template',
      this.chapters().length > 0 ? 'magic-study-reader-template--with-outline' : '',
      this.chapters().length > 0 && this.isOutlineCollapsed() ? 'magic-study-reader-template--outline-collapsed' : '',
      this.isLauncherOpen() ? 'magic-study-reader-template--launcher-open' : '',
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

  protected toggleOutline(): void {
    const next = !this.isOutlineCollapsed();
    if (this.outlineCollapsed() === undefined) {
      this.internalOutlineCollapsed.set(next);
    }
    this.outlineCollapsedChange.emit(next);
  }

  protected setLauncherOpen(open: boolean): void {
    if (this.launcherOpen() === undefined) {
      this.internalLauncherOpen.set(open);
    }
    this.launcherOpenChange.emit(open);
  }

  protected dismissPrompt(): void {
    this.quizPromptDismiss.emit();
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
