import type {
  ReflectiveKeywordDTO,
  ReflectiveMcqQuestionDTO,
  ReflectiveParagraphDTO,
  ReflectiveSubjectiveQuestionDTO,
  ReflectiveTopicSummaryDTO,
} from '@mono-magic/data-access-ts-interfaces';

/** Builds a topic summary with overridable fields. */
export function topicFixture(
  overrides: Partial<ReflectiveTopicSummaryDTO> = {},
): ReflectiveTopicSummaryDTO {
  return {
    id: 'topic-1',
    title: 'Black Hole',
    slug: 'black-hole',
    sourceKind: 'wikipedia',
    paragraphCount: 12,
    keywordCount: 8,
    approvedKeywordCount: 8,
    status: 'ready',
    updatedAt: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}

/** Builds paragraphs `0..count-1`, with a heading on the first one. */
export function paragraphsFixture(count: number, start = 0): ReflectiveParagraphDTO[] {
  return Array.from({ length: count }, (_, i) => ({
    index: start + i,
    heading: i === 0 ? `Section ${start + 1}` : null,
    text: `Paragraph ${start + i} about spacetime.`,
  }));
}

/** Builds an MCQ question whose correct answer is `spacetime`. */
export function mcqQuestionFixture(id: string, paragraphIndex = 0): ReflectiveMcqQuestionDTO {
  return {
    id,
    paragraphIndex,
    keyword: 'spacetime',
    prompt: `A black hole is a region of ____ (${id}).`,
    options: [
      { id: `${id}-a`, text: 'spacetime' },
      { id: `${id}-b`, text: 'nebula' },
    ],
  };
}

/** Builds a keyword DTO. */
export function keywordFixture(
  id: string,
  overrides: Partial<ReflectiveKeywordDTO> = {},
): ReflectiveKeywordDTO {
  return {
    id,
    term: `term-${id}`,
    paragraphIndices: [0],
    isPerson: false,
    posPattern: 'NN',
    frequency: 3,
    approved: null,
    ...overrides,
  };
}

/** Builds a subjective question DTO. */
export function subjectiveQuestionFixture(
  id: string,
  overrides: Partial<ReflectiveSubjectiveQuestionDTO> = {},
): ReflectiveSubjectiveQuestionDTO {
  return {
    id,
    keyword: 'event horizon',
    prompt: `Explain the event horizon (${id}).`,
    referenceSentences: ['The boundary beyond which nothing escapes.'],
    approved: true,
    ...overrides,
  };
}
