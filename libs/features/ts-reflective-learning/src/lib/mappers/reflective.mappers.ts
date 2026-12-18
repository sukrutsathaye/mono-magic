import type {
  MagicCurationKeyword,
  MagicCurationQuestion,
  MagicIngestionProgress,
  MagicIngestionSource,
  MagicIngestionValues,
  MagicKeywordDecision,
  MagicMcqFeedback,
  MagicMcqQuestion,
  MagicQuizResultItem,
  MagicReaderParagraph,
  MagicSubjectiveGrade,
  MagicSubjectiveGradeBand,
  MagicTopicCardItem,
  MagicTopicStatus,
} from '@mono-magic/atomic-design-interfaces';
import type {
  IngestTopicInput,
  IngestionProgressEvent,
  McqQuestionEvaluationDTO,
  ReflectiveGradeBand,
  ReflectiveIngestionStatus,
  ReflectiveKeywordDTO,
  ReflectiveMcqQuestionDTO,
  ReflectiveParagraphDTO,
  ReflectiveSourceKind,
  ReflectiveSubjectiveGradeResultDTO,
  ReflectiveSubjectiveQuestionDTO,
  ReflectiveTopicProgressDTO,
  ReflectiveTopicSummaryDTO,
} from '@mono-magic/data-access-ts-interfaces';

// ---------------------------------------------------------------------------
// Enumerations: the wire uses snake_case, the UI contracts use kebab-case.
// ---------------------------------------------------------------------------

/** Maps a wire source kind (`raw_text`) to its UI source (`raw-text`). */
export function toIngestionSource(kind: ReflectiveSourceKind): MagicIngestionSource {
  return kind === 'raw_text' ? 'raw-text' : kind;
}

/** Maps a UI source (`raw-text`) to its wire source kind (`raw_text`). */
export function toSourceKind(source: MagicIngestionSource): ReflectiveSourceKind {
  return source === 'raw-text' ? 'raw_text' : source;
}

/** Maps a wire grade band (`likely_ok`) to its UI band (`likely-ok`). */
export function toGradeBand(band: ReflectiveGradeBand): MagicSubjectiveGradeBand {
  return band.replace('_', '-') as MagicSubjectiveGradeBand;
}

/** True when a grade band counts as a correct answer (`correct` or `likely_ok`). */
export function isPassingBand(band: ReflectiveGradeBand): boolean {
  return band === 'correct' || band === 'likely_ok';
}

/** Human-readable labels of each wire source kind. */
export const SOURCE_KIND_LABELS: Readonly<Record<ReflectiveSourceKind, string>> = {
  wikipedia: 'Wikipedia',
  raw_text: 'Pasted text',
  markdown: 'Markdown',
  pdf: 'PDF',
  epub: 'EPUB',
};

/** Nominal progress shown on a topic card while ingestion runs. */
const STATUS_PROGRESS: Readonly<Record<ReflectiveIngestionStatus, number>> = {
  pending: 5,
  scraping: 25,
  extracting: 50,
  generating: 75,
  ready: 100,
  failed: 0,
};

// ---------------------------------------------------------------------------
// Topics
// ---------------------------------------------------------------------------

/**
 * Derives the catalog status of a topic: running jobs are `ingesting`, and a
 * ready topic with unapproved keywords `needs-review`.
 */
export function toTopicStatus(topic: ReflectiveTopicSummaryDTO): MagicTopicStatus {
  if (topic.status === 'failed') {
    return 'failed';
  }
  if (topic.status !== 'ready') {
    return 'ingesting';
  }
  return topic.approvedKeywordCount < topic.keywordCount ? 'needs-review' : 'ready';
}

/** Default `updatedLabel` formatter: `Updated YYYY-MM-DD`. */
export function formatUpdatedLabel(isoDate: string): string {
  return `Updated ${isoDate.slice(0, 10)}`;
}

/** Maps a topic summary to a catalog card. */
export function toTopicCard(
  topic: ReflectiveTopicSummaryDTO,
  formatUpdated: (isoDate: string) => string = formatUpdatedLabel,
): MagicTopicCardItem {
  const status = toTopicStatus(topic);
  return {
    id: topic.id,
    title: topic.title,
    sourceLabel: SOURCE_KIND_LABELS[topic.sourceKind],
    paragraphCount: topic.paragraphCount,
    keywordCount: topic.keywordCount,
    approvedKeywordCount: topic.approvedKeywordCount,
    status,
    ...(status === 'ingesting' ? { progressPercent: STATUS_PROGRESS[topic.status] } : {}),
    updatedLabel: formatUpdated(topic.updatedAt),
  };
}

/**
 * Adds a student's saved progress to a topic card: reading progress in percent
 * and a "2 of 5 chapters · Score 80%" summary.
 */
export function withTopicProgress(
  card: MagicTopicCardItem,
  progress: ReflectiveTopicProgressDTO | undefined,
  pageSize = 10,
): MagicTopicCardItem {
  if (!progress || card.status === 'ingesting') {
    return card;
  }
  const chapters = card.chapterCount ?? Math.max(1, Math.ceil(card.paragraphCount / pageSize));
  const completed = progress.chaptersCompleted.filter((index) => index < chapters).length;
  const score = progress.quizzesTaken > 0 ? ` · Score ${Math.round(progress.scorePercent)}%` : '';
  return {
    ...card,
    progressPercent: Math.round((100 * completed) / chapters),
    summary: `${completed} of ${chapters} chapter${chapters === 1 ? '' : 's'}${score}`,
  };
}

// ---------------------------------------------------------------------------
// Reader
// ---------------------------------------------------------------------------

/** Maps a paragraph DTO to a reader paragraph (drops a `null` heading). */
export function toReaderParagraph(paragraph: ReflectiveParagraphDTO): MagicReaderParagraph {
  return {
    index: paragraph.index,
    text: paragraph.text,
    ...(paragraph.heading ? { heading: paragraph.heading } : {}),
  };
}

/** Title of a chapter: its first heading, else `Chapter N` (1-based). */
export function chapterTitle(
  chapterIndex: number,
  paragraphs: readonly ReflectiveParagraphDTO[] = [],
): string {
  return paragraphs.find((p) => p.heading)?.heading ?? `Chapter ${chapterIndex + 1}`;
}

// ---------------------------------------------------------------------------
// Quizzes
// ---------------------------------------------------------------------------

/** Maps an MCQ question DTO to a quiz runner question. */
export function toMcqQuestion(question: ReflectiveMcqQuestionDTO): MagicMcqQuestion {
  return {
    id: question.id,
    prompt: question.prompt,
    options: question.options.map((option) => ({ id: option.id, label: option.text })),
    contextLabel: `Paragraph ${question.paragraphIndex + 1}`,
  };
}

/**
 * Maps a graded MCQ answer to runner feedback. The wire names the correct
 * answer by its text, so it is resolved back to an option id when possible.
 */
export function toMcqFeedback(
  evaluation: McqQuestionEvaluationDTO,
  question?: ReflectiveMcqQuestionDTO,
): MagicMcqFeedback {
  const correct = question?.options.find((o) => o.text === evaluation.correctAnswer);
  return {
    questionId: evaluation.questionId,
    correctOptionId: correct?.id ?? evaluation.correctAnswer,
    isCorrect: evaluation.isCorrect,
    ...(evaluation.explanation ? { explanation: evaluation.explanation } : {}),
  };
}

/** Maps a graded MCQ answer to a result summary row. */
export function toMcqResultItem(evaluation: McqQuestionEvaluationDTO): MagicQuizResultItem {
  return {
    id: evaluation.questionId,
    prompt: evaluation.prompt,
    isCorrect: evaluation.isCorrect,
    userAnswer: evaluation.selectedAnswer,
    expectedAnswer: evaluation.correctAnswer,
    ...(evaluation.explanation ? { explanation: evaluation.explanation } : {}),
    ...(evaluation.paragraphIndex !== undefined ? { sourceParagraphIndex: evaluation.paragraphIndex } : {}),
  };
}

/** Maps a subjective grade DTO to the runner grade. */
export function toSubjectiveGrade(grade: ReflectiveSubjectiveGradeResultDTO): MagicSubjectiveGrade {
  return {
    similarityScore: grade.similarityScore,
    band: toGradeBand(grade.band),
    referenceAnswer: grade.referenceAnswer,
    ...(grade.feedback ? { feedback: grade.feedback } : {}),
  };
}

/** Maps a graded subjective answer to a result summary row. */
export function toSubjectiveResultItem(
  question: Pick<ReflectiveSubjectiveQuestionDTO, 'id' | 'prompt'>,
  userAnswer: string,
  grade: ReflectiveSubjectiveGradeResultDTO,
): MagicQuizResultItem {
  return {
    id: question.id,
    prompt: question.prompt,
    isCorrect: isPassingBand(grade.band),
    userAnswer,
    expectedAnswer: grade.referenceAnswer,
    similarity: grade.similarityScore,
    band: toGradeBand(grade.band),
    ...(grade.feedback ? { explanation: grade.feedback } : {}),
  };
}

// ---------------------------------------------------------------------------
// Curation
// ---------------------------------------------------------------------------

/** Maps the tri-state `approved` flag to a keyword decision (`null` is undecided). */
export function toKeywordDecision(approved?: boolean | null): MagicKeywordDecision | undefined {
  if (approved === true) {
    return 'approved';
  }
  return approved === false ? 'rejected' : undefined;
}

/**
 * Maps a keyword DTO to a curation card. When the topic paragraphs are given,
 * the first paragraph that mentions the keyword becomes its context snippet.
 */
export function toCurationKeyword(
  keyword: ReflectiveKeywordDTO,
  paragraphs: readonly ReflectiveParagraphDTO[] = [],
): MagicCurationKeyword {
  const first = keyword.paragraphIndices[0];
  const snippet = paragraphs.find((p) => p.index === first)?.text;
  const decision = toKeywordDecision(keyword.approved);
  return {
    id: keyword.id,
    term: keyword.term,
    frequency: keyword.frequency,
    tags: keyword.isPerson ? ['person', keyword.posPattern] : [keyword.posPattern],
    ...(snippet ? { contextSnippet: snippet } : {}),
    ...(decision ? { decision } : {}),
  };
}

/** Maps a subjective question DTO to a curation row. */
export function toCurationQuestion(question: ReflectiveSubjectiveQuestionDTO): MagicCurationQuestion {
  return {
    id: question.id,
    keyword: question.keyword,
    prompt: question.prompt,
    approved: question.approved,
    ...(question.referenceSentences.length > 0
      ? { referenceAnswer: question.referenceSentences.join(' ') }
      : {}),
  };
}

// ---------------------------------------------------------------------------
// Ingestion
// ---------------------------------------------------------------------------

/** Maps ingestion form values to the service input, keeping only the fields the source uses. */
export function toIngestTopicInput(values: MagicIngestionValues): IngestTopicInput {
  const usesQuery = values.source === 'wikipedia' || values.source === 'pdf' || values.source === 'epub';
  return {
    title: values.title.trim(),
    sourceKind: toSourceKind(values.source),
    ...(usesQuery
      ? { queryOrUri: (values.query ?? '').trim() }
      : { rawContent: values.content ?? '' }),
    ...(values.useLlm !== undefined ? { useLlm: values.useLlm } : {}),
  };
}

/** Maps an ingestion progress event to the panel progress. */
export function toIngestionProgress(event: IngestionProgressEvent): MagicIngestionProgress {
  return {
    stage: event.status,
    percent: Math.max(0, Math.min(100, Math.round(event.progressPercent))),
    ...(event.message ? { message: event.message } : {}),
  };
}
