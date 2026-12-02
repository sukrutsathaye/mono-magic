import type { MagicTopicCardItem } from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  QuerySpec,
  ReflectiveTopicSummaryDTO,
} from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { formatUpdatedLabel, toTopicCard } from '../mappers/reflective.mappers.js';

/** State of the topic library. */
export interface TopicLibraryState extends AsyncState {
  /** Topics as returned by the service. */
  readonly topics: readonly ReflectiveTopicSummaryDTO[];
  /** Topics mapped to catalog cards. */
  readonly cards: readonly MagicTopicCardItem[];
  /** True when the service has more topics past this page. */
  readonly hasMore: boolean;
  /** Total topic count, when the service reports it. */
  readonly total?: number;
}

/** Options of {@link TopicLibraryController}. */
export interface TopicLibraryControllerOptions {
  /** Formats `updatedAt` into a card's `updatedLabel` (default `Updated YYYY-MM-DD`). */
  readonly formatUpdated?: (isoDate: string) => string;
}

/**
 * Loads the topic catalog for the library page and maps it to catalog cards.
 *
 * @example
 * ```ts
 * const library = new TopicLibraryController(service);
 * library.subscribe((s) => render(s.cards));
 * await library.load({ limit: 24 });
 * ```
 */
export class TopicLibraryController extends BaseController<TopicLibraryState> {
  private lastQuery?: QuerySpec<ReflectiveTopicSummaryDTO>;

  constructor(
    private readonly service: IReflectiveLearningService,
    private readonly options: TopicLibraryControllerOptions = {},
  ) {
    super({ loading: false, topics: [], cards: [], hasMore: false });
  }

  /** Loads topics matching `query`; a newer call supersedes an older one. */
  async load(query?: QuerySpec<ReflectiveTopicSummaryDTO>): Promise<void> {
    this.lastQuery = query;
    this.store.patch({ loading: true, error: undefined });
    const result = await this.latest('list', () => this.service.listTopics(query));
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ loading: false, error: result.error.message });
      return;
    }
    const { items, hasMore, total } = result.value;
    const format = this.options.formatUpdated ?? formatUpdatedLabel;
    this.store.set({
      loading: false,
      topics: items,
      cards: items.map((topic) => toTopicCard(topic, format)),
      hasMore,
      ...(total !== undefined ? { total } : {}),
    });
  }

  /** Reloads with the last query. */
  refresh(): Promise<void> {
    return this.load(this.lastQuery);
  }

  /** Returns the summary of a loaded topic. */
  findTopic(topicId: string): ReflectiveTopicSummaryDTO | undefined {
    return this.getState().topics.find((topic) => topic.id === topicId);
  }
}
