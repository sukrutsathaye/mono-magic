import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import type {
  AtomicSize,
  ChapterReaderOrganismProps,
  ColorIntent,
  MagicReaderParagraph,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAlertComponent } from '../../molecules/alert/alert.component';
import {
  MagicCardActionsDirective,
  MagicCardComponent,
} from '../../molecules/card/card.component';

export type { MagicReaderParagraph };

type ChapterReaderSignalInputs = Omit<
  ChapterReaderOrganismProps,
  'onChapterChange' | 'onQuizClick' | 'onRetry'
>;

/** A run of paragraph text, flagged when it matches a highlight term. */
export interface ReaderTextSegment {
  /** Text of the run. */
  readonly text: string;
  /** True when the run is a highlighted term. */
  readonly highlighted: boolean;
}

/** A paragraph prepared for rendering, with its text split into segments. */
export interface ReaderParagraphView extends MagicReaderParagraph {
  /** Text runs in display order. */
  readonly segments: readonly ReaderTextSegment[];
}

/**
 * Splits `text` into runs, marking whole-word, case-insensitive matches of
 * any of `terms`. Longer terms win over shorter overlapping ones.
 *
 * @example
 * ```ts
 * splitHighlights('An event horizon forms', ['event horizon']);
 * // [{ text: 'An ', highlighted: false },
 * //  { text: 'event horizon', highlighted: true },
 * //  { text: ' forms', highlighted: false }]
 * ```
 */
export function splitHighlights(
  text: string,
  terms: readonly string[],
): ReaderTextSegment[] {
  const cleaned = [...new Set(terms.map((t) => t.trim()).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (cleaned.length === 0 || !text) {
    return [{ text, highlighted: false }];
  }
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${cleaned.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const segments: ReaderTextSegment[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: match[0], highlighted: true });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }
  return segments;
}

/**
 * Angular 22 Material 3 standalone implementation of `MagicChapterReader` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicProgressIndicatorComponent`,
 * `MagicButtonComponent` and `MagicAlertComponent` into a paginated reader that
 * shows one chapter of a Reflective Learning topic at a time, highlights
 * curated keywords, tracks reading progress, and offers a chapter quiz.
 *
 * @example
 * ```html
 * <magic-chapter-reader
 *   topicTitle="Black Hole"
 *   [chapterIndex]="page()"
 *   [totalChapters]="13"
 *   [paragraphs]="paragraphs()"
 *   (chapterChange)="page.set($event)"
 *   (quizClick)="startQuiz($event)"
 * />
 * ```
 */
@Component({
  selector: 'magic-chapter-reader',
  standalone: true,
  imports: [
    MagicAlertComponent,
    MagicButtonComponent,
    MagicCardActionsDirective,
    MagicCardComponent,
    MagicProgressIndicatorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './chapter-reader.component.html',
  styleUrl: './chapter-reader.component.scss',
})
export class MagicChapterReaderComponent
  implements SignalProps<ChapterReaderSignalInputs>
{
  /** Id applied to the inner reader region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the reader region. */
  readonly testId = input<string>();
  /** Accessible name of the reader region (defaults to the topic title). */
  readonly ariaLabel = input<string>();
  /** Topic title rendered as the reader heading. */
  readonly topicTitle = input<string>('');
  /** Optional chapter title (defaults to `Chapter {n} of {total}`). */
  readonly chapterTitle = input<string>();
  /** Zero-based index of the chapter on screen. */
  readonly chapterIndex = input<number>(0);
  /** Total chapters in the topic. */
  readonly totalChapters = input<number>(1);
  /** Paragraphs of the current chapter. */
  readonly paragraphs = input<readonly MagicReaderParagraph[]>([]);
  /** Chapters finished (defaults to `chapterIndex`). */
  readonly chaptersReadCount = input<number>();
  /** Terms highlighted inside paragraph text. */
  readonly highlightTerms = input<readonly string[]>([]);
  /** Renders paragraph numbers in the margin when true. */
  readonly showParagraphNumbers = input<boolean>(false);
  /** Topic-wide index of a paragraph to scroll to and emphasise. */
  readonly focusParagraphIndex = input<number | undefined>(undefined);
  /** Renders the reading progress bar when true. */
  readonly showProgress = input<boolean>(true);
  /** Renders the quiz call to action when true. */
  readonly showQuizAction = input<boolean>(true);
  /** Quiz call-to-action label. */
  readonly quizActionLabel = input<string>('Quiz me on this chapter');
  /** Previous-chapter button label. */
  readonly previousLabel = input<string>('Previous');
  /** Next-chapter button label. */
  readonly nextLabel = input<string>('Next');
  /** Overrides whether Previous is enabled. */
  readonly canGoPrevious = input<boolean>();
  /** Overrides whether Next is enabled. */
  readonly canGoNext = input<boolean>();
  /** Error message shown in place of the paragraphs. */
  readonly errorMessage = input<string>();
  /** Message shown when the chapter has no paragraphs. */
  readonly emptyMessage = input<string>('This chapter has no text yet.');
  /** Applies raised card styling when true. */
  readonly elevated = input<boolean>(true);
  /** Semantic color intent for progress, highlights and actions. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset that also scales the reading font. */
  readonly size = input<AtomicSize>('md');
  /** Disables navigation and actions when true. */
  readonly disabled = input<boolean>(false);
  /** Shows a loading bar in place of the paragraphs when true. */
  readonly loading = input<boolean>(false);

  /** Emits the requested zero-based chapter index. */
  readonly chapterChange = output<number>();
  /** Emits the current chapter index when the quiz action is activated. */
  readonly quizClick = output<number>();
  /** Emits when the error alert's retry action is activated. */
  readonly retry = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Scroll the focused paragraph into view once it is rendered.
    afterRenderEffect(() => {
      const index = this.focusParagraphIndex();
      if (index === undefined || this.loading() || this.paragraphs().length === 0) {
        return;
      }
      const target = this.host.nativeElement.querySelector<HTMLElement>(
        `[data-paragraph-index="${index}"]`,
      );
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    });
  }

  /** Total chapters, never below 1. */
  readonly safeTotal = computed(() => Math.max(1, this.totalChapters()));

  /** Current chapter index clamped to the valid range. */
  readonly safeIndex = computed(() =>
    Math.min(Math.max(0, this.chapterIndex()), this.safeTotal() - 1),
  );

  /** Heading for the current chapter. */
  readonly resolvedChapterTitle = computed(
    () =>
      this.chapterTitle() ||
      `Chapter ${this.safeIndex() + 1} of ${this.safeTotal()}`,
  );

  /** Reading progress, 0-100. */
  readonly progressPercent = computed(() => {
    const read = this.chaptersReadCount() ?? this.safeIndex();
    const clamped = Math.min(Math.max(0, read), this.safeTotal());
    return Math.round((clamped / this.safeTotal()) * 100);
  });

  /** Whether Previous can be activated. */
  readonly previousEnabled = computed(
    () => !this.disabled() && (this.canGoPrevious() ?? this.safeIndex() > 0),
  );

  /** Whether Next can be activated. */
  readonly nextEnabled = computed(
    () =>
      !this.disabled() &&
      (this.canGoNext() ?? this.safeIndex() < this.safeTotal() - 1),
  );

  /** Paragraphs with highlight segments applied. */
  readonly paragraphViews = computed<readonly ReaderParagraphView[]>(() => {
    const terms = this.highlightTerms();
    return this.paragraphs().map((paragraph) => ({
      ...paragraph,
      segments: splitHighlights(paragraph.text, terms),
    }));
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-chapter-reader',
      `magic-chapter-reader--size-${this.size()}`,
      `magic-chapter-reader--color-${this.color()}`,
      this.disabled() ? 'magic-chapter-reader--disabled' : '',
      this.loading() ? 'magic-chapter-reader--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected goPrevious(): void {
    if (this.previousEnabled()) {
      this.chapterChange.emit(this.safeIndex() - 1);
    }
  }

  protected goNext(): void {
    if (this.nextEnabled()) {
      this.chapterChange.emit(this.safeIndex() + 1);
    }
  }

  protected startQuiz(): void {
    if (!this.disabled() && !this.loading()) {
      this.quizClick.emit(this.safeIndex());
    }
  }

  protected handleRetry(): void {
    this.retry.emit();
  }
}
