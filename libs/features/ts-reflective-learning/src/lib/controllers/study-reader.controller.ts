import type {
  MagicReaderParagraph,
  MagicStudyChapter,
  MagicStudyProgress,
} from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  ReflectiveTopicProgressDTO,
} from '@mono-magic/data-access-ts-interfaces';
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
  /** Saved progress (chapters completed, overall score), once loaded. */
  readonly progress?: MagicStudyProgress;
  /** MCQ questions on paragraphs read so far that the student hasn't answered yet. */
  readonly mcqAvailable: number;
  /** All MCQ questions on paragraphs read so far. */
  readonly mcqTotal: number;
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
  mcqAvailable: 0,
  mcqTotal: 0,
};

/**
 * Pages through a topic chapter by chapter (one service page per chapter),
 * keeps a table of contents, saves which chapters were completed, and keeps the
 * overall score and the MCQ questions available so far up to date.
 *
 * Progress and availability requests are best effort: when they fail the
 * reader keeps working and simply shows no progress.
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
  private saved?: ReflectiveTopicProgressDTO;

  constructor(
    private readonly service: IReflectiveLearningService,
    private readonly options: StudyReaderControllerOptions = {},
  ) {
    super(INITIAL);
  }

  /** Opens a topic at `chapterIndex`, forgetting the previous topic's progress. */
  async open(topicId: string, topicTitle: string, chapterIndex = 0): Promise<void> {
    this.titles.clear();
    this.read.clear();
    this.saved = undefined;
    this.store.set({ ...INITIAL, topicId, topicTitle, chapterIndex });
    await Promise.all([this.goToChapter(chapterIndex), this.loadProgress()]);
  }

  /** Reloads saved progress and the MCQ questions available so far (e.g. after a quiz). */
  async refresh(): Promise<void> {
    await Promise.all([this.loadProgress(), this.refreshAvailability()]);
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
    await this.refreshAvailability();
  }

  /** Marks the open chapter read and opens the next one. */
  async next(): Promise<void> {
    const { chapterIndex, canGoNext } = this.getState();
    const saving = this.markRead();
    await Promise.all([saving, canGoNext ? this.goToChapter(chapterIndex + 1) : undefined]);
  }

  /** Opens the previous chapter. */
  previous(): Promise<void> {
    const { chapterIndex, canGoPrevious } = this.getState();
    return canGoPrevious ? this.goToChapter(chapterIndex - 1) : Promise.resolve();
  }

  /** Marks the open chapter read and saves it as completed (e.g. before its quiz). */
  async markRead(): Promise<void> {
    const { topicId, chapterIndex, totalChapters } = this.getState();
    if (topicId === undefined || totalChapters === 0) {
      return;
    }
    this.read.add(chapterIndex);
    this.store.patch(this.toc(totalChapters));
    const result = await this.service.completeChapter(topicId, chapterIndex);
    if (result.ok && this.getState().topicId === topicId) {
      this.applyProgress(result.value);
    }
  }

  private async loadProgress(): Promise<void> {
    const { topicId } = this.getState();
    if (topicId === undefined) {
      return;
    }
    const result = await this.latest('progress', () => this.service.getTopicProgress(topicId));
    if (result?.ok) {
      this.applyProgress(result.value);
    }
  }

  private async refreshAvailability(): Promise<void> {
    const { topicId, maxParagraphIndex } = this.getState();
    if (topicId === undefined || maxParagraphIndex < 0) {
      return;
    }
    const result = await this.latest('availability', () =>
      this.service.getMcqAvailability(topicId, maxParagraphIndex),
    );
    if (result?.ok) {
      this.store.patch({ mcqAvailable: result.value.unseenCount, mcqTotal: result.value.totalCount });
    }
  }

  /** Merges saved chapters into the outline and refreshes the progress summary. */
  private applyProgress(saved: ReflectiveTopicProgressDTO): void {
    this.saved = saved;
    saved.chaptersCompleted.forEach((index) => this.read.add(index));
    const total = this.getState().totalChapters;
    this.store.patch(total > 0 ? this.toc(total) : { chaptersReadCount: this.read.size });
  }

  private toc(
    total: number,
  ): Pick<StudyReaderState, 'chapters' | 'chaptersReadCount' | 'progress'> {
    const saved = this.saved;
    return {
      chapters: Array.from({ length: total }, (_, index) => ({
        index,
        title: this.titles.get(index) ?? chapterTitle(index),
        read: this.read.has(index),
      })),
      chaptersReadCount: this.read.size,
      progress: {
        chaptersCompleted: [...this.read].filter((index) => index < total).length,
        totalChapters: total,
        ...(saved && saved.quizzesTaken > 0
          ? { scorePercent: saved.scorePercent, quizzesTaken: saved.quizzesTaken }
          : {}),
      },
    };
  }
}
