import type { MagicReaderParagraph, MagicStudyChapter } from '@mono-magic/atomic-design-interfaces';
import type { IReflectiveLearningService } from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { chapterTitle, toReaderParagraph } from '../mappers/reflective.mappers.js';

/** State of the study reader. */
export interface StudyReaderState extends AsyncState {
  /** Open topic id, if any. */
  readonly topicId?: string;
  /** Open topic title. */
  readonly topicTitle: string;
  /** Zero-based index of the open chapter. */
  readonly chapterIndex: number;
  /** Chapter count reported by the service. */
  readonly totalChapters: number;
  /** Title of the open chapter. */
  readonly chapterTitle: string;
  /** Paragraphs of the open chapter. */
  readonly paragraphs: readonly MagicReaderParagraph[];
  /** Table of contents; titles of unvisited chapters default to `Chapter N`. */
  readonly chapters: readonly MagicStudyChapter[];
  /** Number of chapters marked read. */
  readonly chaptersReadCount: number;
  /**
   * Highest paragraph index of the open chapter: the gate passed to
   * `createMcqQuiz` so quizzes only cover what the student has read.
   */
  readonly maxParagraphIndex: number;
  /** True when a previous chapter exists. */
  readonly canGoPrevious: boolean;
  /** True when a next chapter exists. */
  readonly canGoNext: boolean;
}

/** Options of {@link StudyReaderController}. */
export interface StudyReaderControllerOptions {
  /** Paragraphs per chapter (default 10). */
  readonly pageSize?: number;
}

const INITIAL: StudyReaderState = {
  loading: false,
  topicTitle: '',
  chapterIndex: 0,
  totalChapters: 0,
  chapterTitle: '',
  paragraphs: [],
  chapters: [],
  chaptersReadCount: 0,
  maxParagraphIndex: -1,
  canGoPrevious: false,
  canGoNext: false,
};

/**
 * Pages through a topic chapter by chapter (one service page per chapter),
 * keeps a table of contents and tracks which chapters were read.
 *
 * @example
 * ```ts
 * const reader = new StudyReaderController(service);
 * await reader.open('topic-1', 'Black Hole');
 * await reader.next(); // marks chapter 1 read and opens chapter 2
 * ```
 */
export class StudyReaderController extends BaseController<StudyReaderState> {
  private readonly titles = new Map<number, string>();
  private readonly read = new Set<number>();

  constructor(
    private readonly service: IReflectiveLearningService,
    private readonly options: StudyReaderControllerOptions = {},
  ) {
    super(INITIAL);
  }

  /** Opens a topic at `chapterIndex`, forgetting the previous topic's progress. */
  open(topicId: string, topicTitle: string, chapterIndex = 0): Promise<void> {
    this.titles.clear();
    this.read.clear();
    this.store.set({ ...INITIAL, topicId, topicTitle, chapterIndex });
    return this.goToChapter(chapterIndex);
  }

  /** Loads chapter `index` of the open topic. */
  async goToChapter(index: number): Promise<void> {
    const { topicId } = this.getState();
    if (topicId === undefined || index < 0) {
      return;
    }
    this.store.patch({ loading: true, error: undefined });
    const pageSize = this.options.pageSize ?? 10;
    const result = await this.latest('chapter', () =>
      this.service.getChapters(topicId, index + 1, pageSize),
    );
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ loading: false, error: result.error.message });
      return;
    }
    const chapter = result.value;
    const title = chapterTitle(index, chapter.paragraphs);
    this.titles.set(index, title);
    const last = chapter.paragraphs.at(-1);
    this.store.patch({
      loading: false,
      chapterIndex: index,
      totalChapters: chapter.totalChapters,
      chapterTitle: title,
      paragraphs: chapter.paragraphs.map(toReaderParagraph),
      maxParagraphIndex: last ? last.index : -1,
      canGoPrevious: index > 0,
      canGoNext: index < chapter.totalChapters - 1,
      ...this.toc(chapter.totalChapters),
    });
  }

  /** Marks the open chapter read and opens the next one. */
  next(): Promise<void> {
    const { chapterIndex, canGoNext } = this.getState();
    this.markRead();
    return canGoNext ? this.goToChapter(chapterIndex + 1) : Promise.resolve();
  }

  /** Opens the previous chapter. */
  previous(): Promise<void> {
    const { chapterIndex, canGoPrevious } = this.getState();
    return canGoPrevious ? this.goToChapter(chapterIndex - 1) : Promise.resolve();
  }

  /** Marks the open chapter read (e.g. before starting its quiz). */
  markRead(): void {
    const { topicId, chapterIndex, totalChapters } = this.getState();
    if (topicId === undefined || totalChapters === 0) {
      return;
    }
    this.read.add(chapterIndex);
    this.store.patch(this.toc(totalChapters));
  }

  private toc(total: number): Pick<StudyReaderState, 'chapters' | 'chaptersReadCount'> {
    return {
      chapters: Array.from({ length: total }, (_, index) => ({
        index,
        title: this.titles.get(index) ?? chapterTitle(index),
        read: this.read.has(index),
      })),
      chaptersReadCount: this.read.size,
    };
  }
}
