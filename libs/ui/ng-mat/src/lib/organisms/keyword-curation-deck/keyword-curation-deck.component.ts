import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  AtomicSize,
  ChipItem,
  ColorIntent,
  KeywordCurationDeckOrganismProps,
  MagicCurationKeyword,
  MagicKeywordDecision,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicCardActionsDirective,
  MagicCardComponent,
} from '../../molecules/card/card.component';
import {
  type ReaderTextSegment,
  splitHighlights,
} from '../chapter-reader/chapter-reader.component';

export type { MagicCurationKeyword, MagicKeywordDecision };

type KeywordCurationDeckSignalInputs = Omit<
  KeywordCurationDeckOrganismProps,
  'onDecision' | 'onIndexChange' | 'onFinish'
>;

/**
 * Angular 22 Material 3 standalone implementation of `MagicKeywordCurationDeck` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicProgressIndicatorComponent`,
 * `MagicChipComponent` and `MagicButtonComponent` into a one-card-at-a-time
 * review deck. Teachers approve or reject each keyword, the deck moves to the
 * next pending card, and the header counts approved, rejected and pending
 * keywords. Decisions are kept locally until the parent passes them back.
 *
 * @example
 * ```html
 * <magic-keyword-curation-deck
 *   topicTitle="Black Hole"
 *   [keywords]="keywords()"
 *   (decision)="save($event.keywordId, $event.decision)"
 * />
 * ```
 */
@Component({
  selector: 'magic-keyword-curation-deck',
  standalone: true,
  imports: [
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
  templateUrl: './keyword-curation-deck.component.html',
  styleUrl: './keyword-curation-deck.component.scss',
})
export class MagicKeywordCurationDeckComponent
  implements SignalProps<KeywordCurationDeckSignalInputs>
{
  /** Id applied to the inner deck region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the deck region. */
  readonly testId = input<string>();
  /** Accessible name of the deck region. */
  readonly ariaLabel = input<string>();
  /** Topic title shown as the heading. */
  readonly topicTitle = input<string>('');
  /** Keywords in review order. */
  readonly keywords = input<readonly MagicCurationKeyword[]>([]);
  /** Controlled card index. */
  readonly currentIndex = input<number | undefined>(undefined);
  /** Initial card index when uncontrolled (defaults to the first pending). */
  readonly defaultIndex = input<number | undefined>(undefined);
  /** Moves to the next pending card after a decision. */
  readonly autoAdvance = input<boolean>(true);
  /** Renders the context snippet. */
  readonly showContext = input<boolean>(true);
  /** Highlights the keyword inside its snippet. */
  readonly highlightInContext = input<boolean>(true);
  /** Approve button label. */
  readonly approveLabel = input<string>('Approve');
  /** Reject button label. */
  readonly rejectLabel = input<string>('Reject');
  /** Message shown once every keyword is decided. */
  readonly completeMessage = input<string>(
    'Every keyword has a decision. You can still revisit any card.',
  );
  /** Message shown when there are no keywords. */
  readonly emptyMessage = input<string>('No keywords to review.');
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(true);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Saving/loading state that blocks decisions. */
  readonly loading = input<boolean>(false);

  /** Emits `{ keywordId, decision }` when a keyword is approved or rejected. */
  readonly decision = output<{
    keywordId: string;
    decision: MagicKeywordDecision;
  }>();
  /** Emits the requested card index on navigation. */
  readonly indexChange = output<number>();
  /** Emits when the finish button is activated. */
  readonly finished = output<void>();

  private readonly internalIndex = signal<number | undefined>(undefined);
  private readonly localDecisions = signal<
    Readonly<Record<string, MagicKeywordDecision>>
  >({});

  /** Keywords with local decisions applied over the input. */
  readonly resolvedKeywords = computed<readonly MagicCurationKeyword[]>(() => {
    const local = this.localDecisions();
    return this.keywords().map((keyword) =>
      local[keyword.id] ? { ...keyword, decision: local[keyword.id] } : keyword,
    );
  });

  /** Counts of approved, rejected and pending keywords. */
  readonly counts = computed(() => {
    const all = this.resolvedKeywords();
    const approved = all.filter((k) => k.decision === 'approved').length;
    const rejected = all.filter((k) => k.decision === 'rejected').length;
    return { approved, rejected, pending: all.length - approved - rejected };
  });

  /** Share of keywords with a decision, 0-100. */
  readonly progressPercent = computed(() => {
    const total = this.resolvedKeywords().length;
    return total === 0
      ? 0
      : Math.round(((total - this.counts().pending) / total) * 100);
  });

  /** True when every keyword has a decision. */
  readonly complete = computed(
    () => this.resolvedKeywords().length > 0 && this.counts().pending === 0,
  );

  /** Effective card index, clamped to the keyword list. */
  readonly index = computed(() => {
    const all = this.resolvedKeywords();
    const firstPending = all.findIndex((k) => !k.decision);
    const raw =
      this.currentIndex() ??
      this.internalIndex() ??
      this.defaultIndex() ??
      Math.max(0, firstPending);
    return Math.min(Math.max(0, raw), Math.max(0, all.length - 1));
  });

  /** Keyword on screen. */
  readonly current = computed<MagicCurationKeyword | undefined>(
    () => this.resolvedKeywords()[this.index()],
  );

  /** Context snippet split into highlighted runs. */
  readonly snippetSegments = computed<readonly ReaderTextSegment[]>(() => {
    const keyword = this.current();
    if (!keyword?.contextSnippet) {
      return [];
    }
    return splitHighlights(
      keyword.contextSnippet,
      this.highlightInContext() ? [keyword.term] : [],
    );
  });

  protected readonly tagChips = computed<ChipItem[]>(() =>
    (this.current()?.tags ?? []).map((tag) => ({ id: tag, label: tag })),
  );

  protected readonly locked = computed(() => this.disabled() || this.loading());

  protected readonly hostClasses = computed(() =>
    [
      'magic-keyword-curation-deck',
      `magic-keyword-curation-deck--size-${this.size()}`,
      `magic-keyword-curation-deck--color-${this.color()}`,
      this.complete() ? 'magic-keyword-curation-deck--complete' : '',
      this.disabled() ? 'magic-keyword-curation-deck--disabled' : '',
      this.loading() ? 'magic-keyword-curation-deck--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected decide(choice: MagicKeywordDecision): void {
    const keyword = this.current();
    if (!keyword || this.locked()) {
      return;
    }
    const at = this.index();
    if (this.currentIndex() === undefined) {
      // Pin the card: the default index follows the first pending keyword,
      // which moves as soon as this decision is recorded.
      this.internalIndex.set(at);
    }
    this.localDecisions.update((all) => ({ ...all, [keyword.id]: choice }));
    this.decision.emit({ keywordId: keyword.id, decision: choice });
    if (this.autoAdvance()) {
      const next = this.nextPendingAfter(at);
      if (next !== undefined) {
        this.goTo(next);
      }
    }
  }

  protected goTo(index: number): void {
    if (
      this.disabled() ||
      index < 0 ||
      index >= this.resolvedKeywords().length ||
      index === this.index()
    ) {
      return;
    }
    if (this.currentIndex() === undefined) {
      this.internalIndex.set(index);
    }
    this.indexChange.emit(index);
  }

  protected finish(): void {
    if (!this.disabled() && this.complete()) {
      this.finished.emit();
    }
  }

  private nextPendingAfter(from: number): number | undefined {
    const all = this.resolvedKeywords();
    for (let step = 1; step < all.length; step++) {
      const i = (from + step) % all.length;
      if (!all[i].decision) {
        return i;
      }
    }
    return undefined;
  }
}
