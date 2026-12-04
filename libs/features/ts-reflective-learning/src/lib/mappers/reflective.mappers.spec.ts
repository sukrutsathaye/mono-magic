import { describe, expect, it } from 'vitest';
import {
  keywordFixture,
  mcqQuestionFixture,
  paragraphsFixture,
  subjectiveQuestionFixture,
  topicFixture,
} from '../testing/fixtures.js';
import {
  chapterTitle,
  isPassingBand,
  toCurationKeyword,
  toCurationQuestion,
  toGradeBand,
  toIngestTopicInput,
  toIngestionProgress,
  toIngestionSource,
  toKeywordDecision,
  toMcqFeedback,
  toMcqQuestion,
  toMcqResultItem,
  toReaderParagraph,
  toSourceKind,
  toSubjectiveGrade,
  toSubjectiveResultItem,
  toTopicCard,
  toTopicStatus,
  withTopicProgress,
} from './reflective.mappers.js';

describe('enumeration mappers', () => {
  it('converts snake_case wire values to kebab-case UI values and back', () => {
    expect(toIngestionSource('raw_text')).toBe('raw-text');
    expect(toIngestionSource('pdf')).toBe('pdf');
    expect(toSourceKind('raw-text')).toBe('raw_text');
    expect(toSourceKind('markdown')).toBe('markdown');
    expect(toGradeBand('likely_ok')).toBe('likely-ok');
    expect(toGradeBand('likely_wrong')).toBe('likely-wrong');
    expect(toGradeBand('correct')).toBe('correct');
    expect(isPassingBand('likely_ok')).toBe(true);
    expect(isPassingBand('likely_wrong')).toBe(false);
  });
});

describe('topic mappers', () => {
  it('derives catalog statuses', () => {
    expect(toTopicStatus(topicFixture())).toBe('ready');
    expect(toTopicStatus(topicFixture({ approvedKeywordCount: 3 }))).toBe('needs-review');
    expect(toTopicStatus(topicFixture({ status: 'extracting' }))).toBe('ingesting');
    expect(toTopicStatus(topicFixture({ status: 'failed' }))).toBe('failed');
  });

  it('maps a summary to a card with progress only while ingesting', () => {
    expect(toTopicCard(topicFixture())).toEqual({
      id: 'topic-1',
      title: 'Black Hole',
      sourceLabel: 'Wikipedia',
      paragraphCount: 12,
      keywordCount: 8,
      approvedKeywordCount: 8,
      status: 'ready',
      updatedLabel: 'Updated 2026-12-01',
    });
    const running = toTopicCard(topicFixture({ status: 'generating', sourceKind: 'raw_text' }), () => 'now');
    expect(running.progressPercent).toBe(75);
    expect(running.sourceLabel).toBe('Pasted text');
    expect(running.updatedLabel).toBe('now');
  });
});

describe('reader mappers', () => {
  it('drops null headings and titles chapters by their first heading', () => {
    const [first, second] = paragraphsFixture(2, 10);
    expect(toReaderParagraph(first)).toEqual({ index: 10, heading: 'Section 11', text: first.text });
    expect(toReaderParagraph(second)).not.toHaveProperty('heading');
    expect(chapterTitle(1, [second, first])).toBe('Section 11');
    expect(chapterTitle(2, [second])).toBe('Chapter 3');
    expect(chapterTitle(0)).toBe('Chapter 1');
  });
});

describe('quiz mappers', () => {
  const question = mcqQuestionFixture('q1', 4);

  it('maps MCQ questions and resolves the correct option id from its text', () => {
    expect(toMcqQuestion(question)).toEqual({
      id: 'q1',
      prompt: question.prompt,
      options: [
        { id: 'q1-a', label: 'spacetime' },
        { id: 'q1-b', label: 'nebula' },
      ],
      contextLabel: 'Paragraph 5',
    });
    const evaluation = {
      questionId: 'q1',
      prompt: question.prompt,
      selectedAnswer: 'nebula',
      correctAnswer: 'spacetime',
      isCorrect: false,
      explanation: 'Spacetime is the manifold.',
    };
    expect(toMcqFeedback(evaluation, question)).toEqual({
      questionId: 'q1',
      correctOptionId: 'q1-a',
      isCorrect: false,
      explanation: 'Spacetime is the manifold.',
    });
    expect(toMcqFeedback({ ...evaluation, explanation: undefined })).toEqual({
      questionId: 'q1',
      correctOptionId: 'spacetime',
      isCorrect: false,
    });
    expect(toMcqResultItem(evaluation)).toEqual({
      id: 'q1',
      prompt: question.prompt,
      isCorrect: false,
      userAnswer: 'nebula',
      expectedAnswer: 'spacetime',
      explanation: 'Spacetime is the manifold.',
    });
    expect(toMcqResultItem({ ...evaluation, explanation: undefined })).not.toHaveProperty('explanation');
    expect(toMcqResultItem({ ...evaluation, paragraphIndex: 7 }).sourceParagraphIndex).toBe(7);
    expect(toMcqResultItem(evaluation)).not.toHaveProperty('sourceParagraphIndex');
  });

  it('maps subjective grades and result rows', () => {
    const grade = {
      questionId: 's1',
      similarityScore: 0.71,
      band: 'likely_ok' as const,
      referenceAnswer: 'The boundary.',
      feedback: 'Close enough.',
    };
    expect(toSubjectiveGrade(grade)).toEqual({
      similarityScore: 0.71,
      band: 'likely-ok',
      referenceAnswer: 'The boundary.',
      feedback: 'Close enough.',
    });
    expect(toSubjectiveGrade({ ...grade, feedback: null })).not.toHaveProperty('feedback');
    const row = toSubjectiveResultItem(subjectiveQuestionFixture('s1'), 'A boundary', grade);
    expect(row).toMatchObject({ id: 's1', isCorrect: true, band: 'likely-ok', similarity: 0.71, explanation: 'Close enough.' });
    const wrong = toSubjectiveResultItem({ id: 's2', prompt: 'P' }, 'x', { ...grade, band: 'wrong', feedback: undefined });
    expect(wrong.isCorrect).toBe(false);
    expect(wrong).not.toHaveProperty('explanation');
  });
});

describe('curation mappers', () => {
  it('maps the tri-state approval flag', () => {
    expect(toKeywordDecision(true)).toBe('approved');
    expect(toKeywordDecision(false)).toBe('rejected');
    expect(toKeywordDecision(null)).toBeUndefined();
    expect(toKeywordDecision()).toBeUndefined();
  });

  it('maps keywords with an optional context snippet', () => {
    const paragraphs = paragraphsFixture(3);
    expect(toCurationKeyword(keywordFixture('k1', { paragraphIndices: [2], isPerson: true, approved: true }), paragraphs)).toEqual({
      id: 'k1',
      term: 'term-k1',
      frequency: 3,
      tags: ['person', 'NN'],
      contextSnippet: 'Paragraph 2 about spacetime.',
      decision: 'approved',
    });
    const bare = toCurationKeyword(keywordFixture('k2'));
    expect(bare.tags).toEqual(['NN']);
    expect(bare).not.toHaveProperty('contextSnippet');
    expect(bare).not.toHaveProperty('decision');
  });

  it('joins reference sentences into a reference answer', () => {
    expect(toCurationQuestion(subjectiveQuestionFixture('s1', { referenceSentences: ['A.', 'B.'] }))).toEqual({
      id: 's1',
      keyword: 'event horizon',
      prompt: 'Explain the event horizon (s1).',
      approved: true,
      referenceAnswer: 'A. B.',
    });
    expect(toCurationQuestion(subjectiveQuestionFixture('s2', { referenceSentences: [] }))).not.toHaveProperty(
      'referenceAnswer',
    );
  });
});

describe('ingestion mappers', () => {
  it('keeps only the fields each source uses', () => {
    expect(toIngestTopicInput({ title: ' Black Hole ', source: 'wikipedia', query: ' Black hole ', content: 'x', useLlm: true })).toEqual({
      title: 'Black Hole',
      sourceKind: 'wikipedia',
      queryOrUri: 'Black hole',
      useLlm: true,
    });
    expect(toIngestTopicInput({ title: 'Notes', source: 'raw-text', content: 'Body' })).toEqual({
      title: 'Notes',
      sourceKind: 'raw_text',
      rawContent: 'Body',
    });
    expect(toIngestTopicInput({ title: 'Book', source: 'epub' })).toEqual({
      title: 'Book',
      sourceKind: 'epub',
      queryOrUri: '',
    });
    expect(toIngestTopicInput({ title: 'Md', source: 'markdown' }).rawContent).toBe('');
  });

  it('clamps and rounds progress', () => {
    expect(toIngestionProgress({ topicId: 't', status: 'extracting', progressPercent: 54.6, message: 'Keywords' })).toEqual({
      stage: 'extracting',
      percent: 55,
      message: 'Keywords',
    });
    expect(toIngestionProgress({ topicId: 't', status: 'ready', progressPercent: 140 }).percent).toBe(100);
    expect(toIngestionProgress({ topicId: 't', status: 'pending', progressPercent: -3 })).toEqual({ stage: 'pending', percent: 0 });
  });
});

describe('withTopicProgress', () => {
  const card = { id: 't', title: 'T', paragraphCount: 45, status: 'ready' as const };
  const progress = { topicId: 't', chaptersCompleted: [0, 1, 9], quizzesTaken: 0, correctCount: 0, answeredCount: 0, scorePercent: 0 };

  it('adds reading progress and the score once a quiz was taken', () => {
    expect(withTopicProgress(card, progress)).toMatchObject({ progressPercent: 40, summary: '2 of 5 chapters' });
    expect(withTopicProgress({ ...card, chapterCount: 2 }, { ...progress, quizzesTaken: 1, scorePercent: 66.7 })).toMatchObject({
      progressPercent: 100,
      summary: '2 of 2 chapters · Score 67%',
    });
    expect(withTopicProgress({ ...card, paragraphCount: 0 }, progress).summary).toBe('1 of 1 chapter');
  });

  it('leaves cards without progress or still ingesting untouched', () => {
    expect(withTopicProgress(card, undefined)).toBe(card);
    const ingesting = { ...card, status: 'ingesting' as const, progressPercent: 30 };
    expect(withTopicProgress(ingesting, progress)).toBe(ingesting);
  });
});
