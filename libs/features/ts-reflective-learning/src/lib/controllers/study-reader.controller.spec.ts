import { describe, expect, it, vi } from 'vitest';
import { createFakeService, fail, okAsync } from '../testing/fake-service.js';
import { paragraphsFixture } from '../testing/fixtures.js';
import { StudyReaderController } from './study-reader.controller.js';

const chapter = (page: number, count = 3, totalChapters = 3) =>
  okAsync({
    topicId: 't1',
    page,
    pageSize: count,
    totalParagraphs: count * totalChapters,
    totalChapters,
    paragraphs: paragraphsFixture(count, (page - 1) * count),
  });

function setup(pageSize?: number) {
  const getChapters = vi.fn((_topicId: string, page = 1, size = 10) => chapter(page, Math.min(size, 3)));
  const reader = new StudyReaderController(createFakeService({ getChapters }), pageSize ? { pageSize } : {});
  return { reader, getChapters };
}

describe('StudyReaderController', () => {
  it('ignores navigation before a topic is open', async () => {
    const { reader, getChapters } = setup();
    await reader.goToChapter(1);
    await reader.next();
    await reader.previous();
    reader.markRead();
    expect(getChapters).not.toHaveBeenCalled();
    expect(reader.getState().chaptersReadCount).toBe(0);
  });

  it('opens a topic, pages chapters and builds the table of contents', async () => {
    const { reader, getChapters } = setup(3);
    await reader.open('t1', 'Black Hole');
    expect(getChapters).toHaveBeenLastCalledWith('t1', 1, 3);
    expect(reader.getState()).toMatchObject({
      topicTitle: 'Black Hole',
      chapterIndex: 0,
      totalChapters: 3,
      chapterTitle: 'Section 1',
      maxParagraphIndex: 2,
      canGoPrevious: false,
      canGoNext: true,
    });
    expect(reader.getState().chapters.map((c) => c.title)).toEqual(['Section 1', 'Chapter 2', 'Chapter 3']);

    await reader.next();
    expect(reader.getState()).toMatchObject({ chapterIndex: 1, chaptersReadCount: 1, maxParagraphIndex: 5, canGoPrevious: true });
    expect(reader.getState().chapters[0].read).toBe(true);
    expect(reader.getState().chapters[1].title).toBe('Section 4');

    await reader.next();
    expect(reader.getState().canGoNext).toBe(false);
    await reader.next();
    expect(reader.getState()).toMatchObject({ chapterIndex: 2, chaptersReadCount: 3 });
    expect(getChapters).toHaveBeenCalledTimes(3);

    await reader.previous();
    expect(reader.getState().chapterIndex).toBe(1);
    await reader.goToChapter(-1);
    expect(reader.getState().chapterIndex).toBe(1);
  });

  it('uses 10 paragraphs per chapter by default and resets progress on open', async () => {
    const { reader, getChapters } = setup();
    await reader.open('t1', 'A', 1);
    expect(getChapters).toHaveBeenLastCalledWith('t1', 2, 10);
    reader.markRead();
    expect(reader.getState().chaptersReadCount).toBe(1);
    await reader.previous();
    await reader.previous();
    expect(reader.getState().chapterIndex).toBe(0);
    await reader.open('t2', 'B');
    expect(reader.getState()).toMatchObject({ topicId: 't2', chaptersReadCount: 0 });
  });

  it('handles empty chapters and errors', async () => {
    const getChapters = vi
      .fn()
      .mockReturnValueOnce(okAsync({ topicId: 't', page: 1, pageSize: 10, totalParagraphs: 0, totalChapters: 1, paragraphs: [] }))
      .mockReturnValueOnce(fail('not found'));
    const reader = new StudyReaderController(createFakeService({ getChapters }));
    await reader.open('t', 'Empty');
    expect(reader.getState()).toMatchObject({ chapterTitle: 'Chapter 1', maxParagraphIndex: -1, canGoNext: false });
    await reader.goToChapter(0);
    expect(reader.getState()).toMatchObject({ loading: false, error: 'not found' });
  });

  it('drops a stale chapter response', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const getChapters = vi.fn(async (_t: string, page = 1) => {
      if (page === 2) {
        await gate;
      }
      return chapter(page);
    });
    const reader = new StudyReaderController(createFakeService({ getChapters }), { pageSize: 3 });
    await reader.open('t1', 'T');
    const slow = reader.goToChapter(1);
    await reader.goToChapter(2);
    release();
    await slow;
    expect(reader.getState().chapterIndex).toBe(2);
  });

  it('loads saved progress, availability and saves completed chapters', async () => {
    const progress = (chaptersCompleted: number[], quizzesTaken = 0) =>
      okAsync({
        topicId: 't1',
        chaptersCompleted,
        quizzesTaken,
        correctCount: quizzesTaken * 3,
        answeredCount: quizzesTaken * 4,
        scorePercent: quizzesTaken ? 75 : 0,
      });
    const getChapters = vi.fn((_t: string, page = 1) => chapter(page));
    const getTopicProgress = vi.fn(() => progress([2], 1));
    const completeChapter = vi.fn((_t: string, index: number) => progress([index, 2], 1));
    const getMcqAvailability = vi.fn((topicId: string, maxParagraphIndex: number) =>
      okAsync({ topicId, maxParagraphIndex, totalCount: maxParagraphIndex + 1, unseenCount: maxParagraphIndex }),
    );
    const reader = new StudyReaderController(
      createFakeService({ getChapters, getTopicProgress, completeChapter, getMcqAvailability }),
      { pageSize: 3 },
    );
    await reader.open('t1', 'Black Hole');
    expect(getMcqAvailability).toHaveBeenLastCalledWith('t1', 2);
    expect(reader.getState()).toMatchObject({
      mcqAvailable: 2,
      mcqTotal: 3,
      chaptersReadCount: 1,
      progress: { chaptersCompleted: 1, totalChapters: 3, scorePercent: 75, quizzesTaken: 1 },
    });
    expect(reader.getState().chapters[2].read).toBe(true);

    await reader.next();
    expect(completeChapter).toHaveBeenCalledWith('t1', 0);
    expect(getMcqAvailability).toHaveBeenLastCalledWith('t1', 5);
    expect(reader.getState().progress).toMatchObject({ chaptersCompleted: 2, totalChapters: 3 });

    getTopicProgress.mockReturnValueOnce(progress([0, 1, 2], 2));
    await reader.refresh();
    expect(reader.getState().progress?.chaptersCompleted).toBe(3);
  });

  it('keeps reading when progress and availability requests fail', async () => {
    const getChapters = vi.fn((_t: string, page = 1) => chapter(page));
    const reader = new StudyReaderController(createFakeService({ getChapters }), { pageSize: 3 });
    await reader.open('t1', 'Black Hole');
    await reader.markRead();
    expect(reader.getState()).toMatchObject({
      error: undefined,
      mcqAvailable: 0,
      chaptersReadCount: 1,
      progress: { chaptersCompleted: 1, totalChapters: 3 },
    });
    expect(reader.getState().progress?.scorePercent).toBeUndefined();
  });

  it('applies progress that arrives before the first chapter', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const getChapters = vi.fn(async (_t: string, page = 1) => {
      await gate;
      return chapter(page);
    });
    const getTopicProgress = vi.fn(() =>
      okAsync({ topicId: 't1', chaptersCompleted: [0, 1], quizzesTaken: 0, correctCount: 0, answeredCount: 0, scorePercent: 0 }),
    );
    const reader = new StudyReaderController(createFakeService({ getChapters, getTopicProgress }), { pageSize: 3 });
    const opening = reader.open('t1', 'Black Hole');
    await vi.waitFor(() => expect(reader.getState().chaptersReadCount).toBe(2));
    release();
    await opening;
    expect(reader.getState().progress).toEqual({ chaptersCompleted: 2, totalChapters: 3 });
  });
});
