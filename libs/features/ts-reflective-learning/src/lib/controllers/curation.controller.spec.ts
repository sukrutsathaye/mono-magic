import { describe, expect, it, vi } from 'vitest';
import { createFakeService, fail, okAsync } from '../testing/fake-service.js';
import { keywordFixture, paragraphsFixture, subjectiveQuestionFixture } from '../testing/fixtures.js';
import { CurationController } from './curation.controller.js';

const keywords = [
  keywordFixture('k1', { approved: true }),
  keywordFixture('k2', { paragraphIndices: [1] }),
  keywordFixture('k3'),
];
const questions = [
  subjectiveQuestionFixture('q1', { approved: false }),
  subjectiveQuestionFixture('q2'),
];

function setup(overrides: Parameters<typeof createFakeService>[0] = {}) {
  const curateKeyword = vi.fn((_t: string, id: string, approved: boolean) =>
    okAsync(keywordFixture(id, { approved })),
  );
  const curateSubjectiveQuestion = vi.fn(
    (_t: string, id: string, patch: { prompt?: string; approved: boolean }) =>
      okAsync(subjectiveQuestionFixture(id, { ...patch, prompt: patch.prompt ?? `Saved ${id}` })),
  );
  const service = createFakeService({
    listKeywordsForCuration: () => okAsync(keywords),
    listSubjectiveQuestions: () => okAsync(questions),
    curateKeyword,
    curateSubjectiveQuestion,
    ...overrides,
  });
  return { curation: new CurationController(service), curateKeyword, curateSubjectiveQuestion };
}

describe('CurationController', () => {
  it('ignores changes before a topic is loaded', async () => {
    const { curation, curateKeyword, curateSubjectiveQuestion } = setup();
    await curation.decideKeyword('k1', 'approved');
    await curation.setQuestionApproval('q1', true);
    curation.setKeywordIndex(4);
    expect(curateKeyword).not.toHaveBeenCalled();
    expect(curateSubjectiveQuestion).not.toHaveBeenCalled();
    expect(curation.getState().keywordIndex).toBe(0);
  });

  it('loads cards, counts pending items and starts at the first undecided keyword', async () => {
    const { curation } = setup();
    await curation.load('t1', paragraphsFixture(2));
    const state = curation.getState();
    expect(state).toMatchObject({ topicId: 't1', loading: false, keywordIndex: 1, pendingKeywordCount: 2, pendingQuestionCount: 1 });
    expect(state.keywords[1].contextSnippet).toBe('Paragraph 1 about spacetime.');
    expect(state.questions[0].referenceAnswer).toBe('The boundary beyond which nothing escapes.');
    curation.setKeywordIndex(9);
    expect(curation.getState().keywordIndex).toBe(2);
    curation.setKeywordIndex(-2);
    expect(curation.getState().keywordIndex).toBe(0);
  });

  it('decides keywords optimistically, advances and blocks double saves', async () => {
    const { curation, curateKeyword } = setup();
    await curation.load('t1');
    const pending = curation.decideKeyword('k2', 'rejected');
    expect(curation.getState()).toMatchObject({ keywordIndex: 2, pendingKeywordCount: 1, savingIds: ['k2'] });
    await curation.decideKeyword('k2', 'approved');
    await pending;
    expect(curateKeyword).toHaveBeenCalledTimes(1);
    expect(curateKeyword).toHaveBeenCalledWith('t1', 'k2', false);
    expect(curation.getState().keywords[1].decision).toBe('rejected');
    expect(curation.getState().savingIds).toEqual([]);

    await curation.decideKeyword('k3', 'approved');
    expect(curation.getState()).toMatchObject({ keywordIndex: 2, pendingKeywordCount: 0 });
    await curation.decideKeyword('missing', 'approved');
    expect(curateKeyword).toHaveBeenCalledTimes(2);
  });

  it('rolls back a rejected keyword decision', async () => {
    const { curation } = setup({ curateKeyword: () => fail('forbidden') });
    await curation.load('t1');
    await curation.decideKeyword('k3', 'approved');
    expect(curation.getState()).toMatchObject({ error: 'forbidden', pendingKeywordCount: 2, savingIds: [] });
    expect(curation.getState().keywords[2].decision).toBeUndefined();
  });

  it('approves and edits questions with rollback on failure', async () => {
    const curateSubjectiveQuestion = vi
      .fn()
      .mockImplementationOnce((_t: string, id: string, patch: { approved: boolean }) =>
        okAsync(subjectiveQuestionFixture(id, patch)),
      )
      .mockReturnValueOnce(fail('conflict'))
      .mockImplementationOnce((_t: string, id: string, patch: { prompt: string; approved: boolean }) =>
        okAsync(subjectiveQuestionFixture(id, patch)),
      );
    const { curation } = setup({ curateSubjectiveQuestion });
    await curation.load('t1');

    const approving = curation.setQuestionApproval('q1', true);
    expect(curation.getState()).toMatchObject({ pendingQuestionCount: 0, savingIds: ['q1'] });
    await curation.setQuestionApproval('q1', false);
    await approving;
    expect(curateSubjectiveQuestion).toHaveBeenCalledTimes(1);
    expect(curation.getState().questions[0].approved).toBe(true);

    await curation.saveQuestionPrompt('q2', 'Broken edit');
    expect(curateSubjectiveQuestion).toHaveBeenLastCalledWith('t1', 'q2', { prompt: 'Broken edit', approved: true });
    expect(curation.getState()).toMatchObject({ error: 'conflict' });
    expect(curation.getState().questions[1].prompt).toBe('Explain the event horizon (q2).');

    await curation.saveQuestionPrompt('q2', 'Define the event horizon.');
    expect(curation.getState().error).toBeUndefined();
    expect(curation.getState().questions[1].prompt).toBe('Define the event horizon.');

    await curation.saveQuestionPrompt('missing', 'x');
    expect(curateSubjectiveQuestion).toHaveBeenCalledTimes(3);
  });

  it('reports load errors from either list and ignores saves for a topic left meanwhile', async () => {
    const failingKeywords = setup({ listKeywordsForCuration: () => fail('keywords down') }).curation;
    await failingKeywords.load('t1');
    expect(failingKeywords.getState()).toMatchObject({ loading: false, error: 'keywords down' });

    const failingQuestions = setup({ listSubjectiveQuestions: () => fail('questions down') }).curation;
    await failingQuestions.load('t1');
    expect(failingQuestions.getState().error).toBe('questions down');

    const { curation } = setup();
    await curation.load('t1');
    const keyword = curation.decideKeyword('k2', 'approved');
    const question = curation.setQuestionApproval('q1', true);
    const reload = curation.load('t2');
    await Promise.all([keyword, question, reload]);
    expect(curation.getState()).toMatchObject({ topicId: 't2', savingIds: [], pendingKeywordCount: 2 });
  });

  it('drops a stale load', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const listKeywordsForCuration = vi
      .fn()
      .mockImplementationOnce(async () => {
        await gate;
        return okAsync([keywordFixture('old')]);
      })
      .mockImplementation(() => okAsync(keywords));
    const { curation } = setup({ listKeywordsForCuration });
    const first = curation.load('t1');
    await curation.load('t2');
    release();
    await first;
    expect(curation.getState().keywords.map((k) => k.id)).toEqual(['k1', 'k2', 'k3']);
  });
});
