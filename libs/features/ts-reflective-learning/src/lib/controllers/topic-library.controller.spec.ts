import { describe, expect, it, vi } from 'vitest';
import { ok } from '@mono-magic/utils-ts-core';
import { createFakeService, deferred, fail, okAsync } from '../testing/fake-service.js';
import { topicFixture } from '../testing/fixtures.js';
import { TopicLibraryController } from './topic-library.controller.js';

const page = (ids: string[], total?: number) => ({
  items: ids.map((id) => topicFixture({ id, title: id })),
  hasMore: false,
  ...(total !== undefined ? { total } : {}),
});

describe('TopicLibraryController', () => {
  it('loads topics, maps cards and refreshes with the last query', async () => {
    const listTopics = vi.fn().mockReturnValueOnce(okAsync(page(['a', 'b'], 2))).mockReturnValueOnce(okAsync(page(['c'])));
    const library = new TopicLibraryController(createFakeService({ listTopics }), {
      formatUpdated: () => 'today',
    });
    const states: boolean[] = [];
    library.subscribe((s) => states.push(s.loading));

    await library.load({ limit: 5 });
    expect(states).toEqual([true, false]);
    expect(library.getState().cards.map((c) => c.id)).toEqual(['a', 'b']);
    expect(library.getState().cards[0].updatedLabel).toBe('today');
    expect(library.getState().total).toBe(2);
    expect(library.findTopic('b')?.title).toBe('b');
    expect(library.findTopic('zzz')).toBeUndefined();

    await library.refresh();
    expect(listTopics).toHaveBeenLastCalledWith({ limit: 5 });
    expect(library.getState().topics).toHaveLength(1);
    expect(library.getState()).not.toHaveProperty('total');
    expect(library.getState().cards[0].updatedLabel).toBe('today');
  });

  it('adds saved progress to the cards', async () => {
    const listTopics = vi.fn(() => okAsync(page(['a', 'b'])));
    const listProgress = vi.fn(() =>
      okAsync([
        { topicId: 'a', chaptersCompleted: [0], quizzesTaken: 2, correctCount: 6, answeredCount: 8, scorePercent: 75 },
      ]),
    );
    const library = new TopicLibraryController(createFakeService({ listTopics, listProgress }));
    await library.load();
    const [a, b] = library.getState().cards;
    expect(a.summary).toMatch(/^1 of \d+ chapters · Score 75%$/);
    expect(a.progressPercent).toBeGreaterThan(0);
    expect(b.summary).toBeUndefined();
  });

  it('uses the default date label and reports errors', async () => {
    const library = new TopicLibraryController(
      createFakeService({
        listTopics: vi.fn().mockReturnValueOnce(okAsync(page(['a']))).mockReturnValueOnce(fail('offline')),
      }),
    );
    await library.load();
    expect(library.getState().cards[0].updatedLabel).toBe('Updated 2026-12-01');
    await library.load();
    expect(library.getState()).toMatchObject({ loading: false, error: 'offline' });
    expect(library.getState().cards).toHaveLength(1);
  });

  it('ignores a slow response superseded by a newer load', async () => {
    const slow = deferred<ReturnType<typeof ok>>();
    const listTopics = vi
      .fn()
      .mockReturnValueOnce(slow.promise)
      .mockReturnValueOnce(okAsync(page(['new'])));
    const library = new TopicLibraryController(createFakeService({ listTopics }));
    const first = library.load();
    await library.load();
    slow.resolve(ok(page(['old'])));
    await first;
    expect(library.getState().cards.map((c) => c.id)).toEqual(['new']);
  });
});
