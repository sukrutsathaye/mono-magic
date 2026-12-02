import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import type {
  AtomicSize,
  ChipItem,
  ColorIntent,
  MagicTopicCardAction,
  MagicTopicCardItem,
  MagicTopicCatalogColumns,
  MagicTopicCatalogFilter,
  MagicTopicCatalogRole,
  MagicTopicStatus,
  TopicCatalogGridOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { TOPIC_CATALOG_FILTERS } from '@mono-magic/atomic-design-interfaces';
import { MagicBadgeComponent } from '../../atoms/badge/badge.component';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicCardComponent,
  MagicCardFooterDirective,
  MagicCardHeaderDirective,
} from '../../molecules/card/card.component';
import { MagicSearchBarComponent } from '../../molecules/search-bar/search-bar.component';

export type {
  MagicTopicCardAction,
  MagicTopicCardItem,
  MagicTopicCatalogColumns,
  MagicTopicCatalogFilter,
  MagicTopicCatalogRole,
  MagicTopicStatus,
};

type TopicCatalogGridSignalInputs = Omit<
  TopicCatalogGridOrganismProps,
  'onSearchChange' | 'onStatusFilterChange' | 'onActionClick'
>;

/** Paragraphs per chapter, used when a topic has no explicit `chapterCount`. */
const PARAGRAPHS_PER_CHAPTER = 10;

/** Default actions: Read for everyone, Curate for teachers and admins. */
export const DEFAULT_TOPIC_CARD_ACTIONS: readonly MagicTopicCardAction[] = [
  { id: 'read', label: 'Read', icon: 'menu_book' },
  {
    id: 'curate',
    label: 'Curate',
    icon: 'rule',
    roles: ['teacher', 'admin'],
    enabledStatuses: ['ready', 'needs-review'],
  },
];

const STATUS_LABEL: Record<MagicTopicStatus, string> = {
  ready: 'Ready',
  ingesting: 'Ingesting',
  'needs-review': 'Needs review',
  failed: 'Failed',
};

const STATUS_COLOR: Record<MagicTopicStatus, ColorIntent> = {
  ready: 'success',
  ingesting: 'primary',
  'needs-review': 'warning',
  failed: 'error',
};

const FILTER_LABEL: Record<MagicTopicCatalogFilter, string> = {
  all: 'All',
  ...STATUS_LABEL,
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicTopicCatalogGrid` (Organism).
 *
 * Composes `MagicSearchBarComponent`, `MagicChipComponent`, `MagicCardComponent`,
 * `MagicBadgeComponent`, `MagicProgressIndicatorComponent` and
 * `MagicButtonComponent` into a searchable, status-filterable grid of
 * Reflective Learning topics. Card actions are filtered by the viewer `role`
 * and enabled only for the statuses each action allows.
 *
 * @example
 * ```html
 * <magic-topic-catalog-grid
 *   [topics]="topics"
 *   role="teacher"
 *   (actionClick)="open($event.topic, $event.action)"
 * />
 * ```
 */
@Component({
  selector: 'magic-topic-catalog-grid',
  standalone: true,
  imports: [
    MagicBadgeComponent,
    MagicButtonComponent,
    MagicCardComponent,
    MagicCardFooterDirective,
    MagicCardHeaderDirective,
    MagicChipComponent,
    MagicProgressIndicatorComponent,
    MagicSearchBarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './topic-catalog-grid.component.html',
  styleUrl: './topic-catalog-grid.component.scss',
})
export class MagicTopicCatalogGridComponent
  implements SignalProps<TopicCatalogGridSignalInputs>
{
  /** Id applied to the inner catalog region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the catalog region. */
  readonly testId = input<string>();
  /** Accessible name of the catalog region (defaults to `title`). */
  readonly ariaLabel = input<string>();
  /** Optional heading rendered above the grid. */
  readonly title = input<string>();
  /** Optional supporting text rendered under `title`. */
  readonly subtitle = input<string>();
  /** Topics to render. */
  readonly topics = input<readonly MagicTopicCardItem[]>([]);
  /** Viewer role that filters actions and reveals curation counts. */
  readonly role = input<MagicTopicCatalogRole>('student');
  /** Card actions (defaults to {@link DEFAULT_TOPIC_CARD_ACTIONS}). */
  readonly actions = input<readonly MagicTopicCardAction[]>(
    DEFAULT_TOPIC_CARD_ACTIONS,
  );
  /** Renders the search bar when true. */
  readonly searchable = input<boolean>(true);
  /** Two-way bindable search query matched against title, summary and tags. */
  readonly searchQuery = model<string>('');
  /** Search bar placeholder text. */
  readonly searchPlaceholder = input<string>('Search topics');
  /** Renders status filter chips; defaults to true for teachers and admins. */
  readonly showStatusFilter = input<boolean | undefined>(undefined);
  /** Controlled status filter. */
  readonly statusFilter = input<MagicTopicCatalogFilter | undefined>(undefined);
  /** Initial status filter when uncontrolled. */
  readonly defaultStatusFilter = input<MagicTopicCatalogFilter>('all');
  /** Maximum grid columns on wide screens. */
  readonly columns = input<MagicTopicCatalogColumns>(3);
  /** Message shown when `topics` is empty. */
  readonly emptyMessage = input<string>('No topics yet.');
  /** Message shown when no topic matches the search or filter. */
  readonly emptyFilterMessage = input<string>(
    'No topics match your search.',
  );
  /** Applies raised card styling when true. */
  readonly elevated = input<boolean>(false);
  /** Semantic color intent for actions and accents. */
  readonly color = input<ColorIntent>('primary');
  /** Standardized density/size preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every interactive control when true. */
  readonly disabled = input<boolean>(false);
  /** Shows a loading bar when true. */
  readonly loading = input<boolean>(false);

  /** Emits the search query on every change. */
  readonly searchChange = output<string>();
  /** Emits the status filter when a filter chip is selected. */
  readonly statusFilterChange = output<MagicTopicCatalogFilter>();
  /** Emits `{ topic, action }` when a card action is activated. */
  readonly actionClick = output<{
    topic: MagicTopicCardItem;
    action: MagicTopicCardAction;
  }>();

  private readonly uncontrolledFilter = signal<
    MagicTopicCatalogFilter | undefined
  >(undefined);

  /** Effective status filter (`statusFilter` overrides internal state). */
  readonly currentFilter = computed<MagicTopicCatalogFilter>(
    () =>
      this.statusFilter() ??
      this.uncontrolledFilter() ??
      this.defaultStatusFilter(),
  );

  /** True when the viewer may see curation counts and the status filter. */
  readonly isCurator = computed(() => this.role() !== 'student');

  /** Whether the status filter chips render. */
  readonly statusFilterVisible = computed(
    () => this.showStatusFilter() ?? this.isCurator(),
  );

  /** Actions the current role is allowed to see. */
  readonly visibleActions = computed(() =>
    this.actions().filter(
      (action) => !action.roles || action.roles.includes(this.role()),
    ),
  );

  /** Topics matching the search query and the status filter. */
  readonly filteredTopics = computed<readonly MagicTopicCardItem[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const filter = this.currentFilter();
    return this.topics().filter((topic) => {
      if (filter !== 'all' && statusOf(topic) !== filter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return [topic.title, topic.summary ?? '', ...(topic.tags ?? [])].some(
        (field) => field.toLowerCase().includes(query),
      );
    });
  });

  protected readonly filterChips = computed<ChipItem[]>(() =>
    TOPIC_CATALOG_FILTERS.map((filter) => ({
      id: filter,
      label: `${FILTER_LABEL[filter]} (${this.countFor(filter)})`,
      selected: filter === this.currentFilter(),
      disabled: this.disabled(),
    })),
  );

  protected readonly searchBarSize = computed<AtomicSize>(() =>
    this.size() === 'xl' ? 'lg' : this.size(),
  );

  protected readonly hostClasses = computed(() =>
    [
      'magic-topic-catalog-grid',
      `magic-topic-catalog-grid--size-${this.size()}`,
      `magic-topic-catalog-grid--color-${this.color()}`,
      this.disabled() ? 'magic-topic-catalog-grid--disabled' : '',
      this.loading() ? 'magic-topic-catalog-grid--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected statusLabel(topic: MagicTopicCardItem): string {
    return STATUS_LABEL[statusOf(topic)];
  }

  protected statusColor(topic: MagicTopicCardItem): ColorIntent {
    return STATUS_COLOR[statusOf(topic)];
  }

  protected chapterCount(topic: MagicTopicCardItem): number {
    return (
      topic.chapterCount ??
      Math.ceil(topic.paragraphCount / PARAGRAPHS_PER_CHAPTER)
    );
  }

  protected progressOf(topic: MagicTopicCardItem): number | undefined {
    const value = topic.progressPercent;
    if (value === undefined) {
      return undefined;
    }
    return Math.min(100, Math.max(0, Math.round(value)));
  }

  protected progressLabel(topic: MagicTopicCardItem): string {
    return statusOf(topic) === 'ingesting' ? 'Ingestion' : 'Read';
  }

  protected tagChips(topic: MagicTopicCardItem): ChipItem[] {
    return (topic.tags ?? []).map((tag) => ({ id: tag, label: tag }));
  }

  protected actionVariant(
    action: MagicTopicCardAction,
    position: number,
  ): MagicTopicCardAction['variant'] {
    return action.variant ?? (position === 0 ? 'filled' : 'outlined');
  }

  /** True when `action` cannot be activated on `topic`. */
  isActionDisabled(
    topic: MagicTopicCardItem,
    action: MagicTopicCardAction,
  ): boolean {
    if (this.disabled() || topic.disabled) {
      return true;
    }
    const allowed = action.enabledStatuses ?? ['ready'];
    return !allowed.includes(statusOf(topic));
  }

  protected handleSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.searchChange.emit(query);
  }

  protected handleFilterChipChanged(event: {
    chip: ChipItem;
    selected: boolean;
  }): void {
    if (this.disabled()) {
      return;
    }
    const next = (
      event.selected ? event.chip.id : 'all'
    ) as MagicTopicCatalogFilter;
    if (this.statusFilter() === undefined) {
      this.uncontrolledFilter.set(next);
    }
    this.statusFilterChange.emit(next);
  }

  protected handleAction(
    topic: MagicTopicCardItem,
    action: MagicTopicCardAction,
  ): void {
    if (this.isActionDisabled(topic, action)) {
      return;
    }
    this.actionClick.emit({ topic, action });
  }

  private countFor(filter: MagicTopicCatalogFilter): number {
    const topics = this.topics();
    return filter === 'all'
      ? topics.length
      : topics.filter((topic) => statusOf(topic) === filter).length;
  }
}

function statusOf(topic: MagicTopicCardItem): MagicTopicStatus {
  return topic.status ?? 'ready';
}
