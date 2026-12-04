/**
 * Compile-time contract between the FastAPI service and this client.
 *
 * `generated/reflective-api.openapi.ts` is generated from the committed
 * `apps/api-reflective-learning/openapi.json`. Each entry below fails `typecheck` when the
 * server's schema stops fitting the DTO the client exposes (responses), or when a
 * client request no longer fits what the server accepts (requests).
 */
import type {
  ExtractorComparisonDTO,
  IngestionProgressEvent,
  IngestTopicAcceptedDTO,
  IngestTopicInput,
  McqAnswerSubmissionItem,
  McqQuizSubmissionResultDTO,
  PaginatedResult,
  ReflectiveKeywordDTO,
  ReflectiveMcqAvailabilityDTO,
  ReflectiveMcqQuizSessionDTO,
  ReflectiveSubjectiveGradeResultDTO,
  ReflectiveSubjectiveQuestionDTO,
  ReflectiveTopicProgressDTO,
  ReflectiveTopicSummaryDTO,
  TopicChapterPageDTO,
} from '@mono-magic/data-access-ts-interfaces';
import type { components } from './generated/reflective-api.openapi.js';

type Schemas = components['schemas'];

/** Resolves to `true` only when `TFrom` is assignable to `TTo`. */
type Fits<TFrom extends TTo, TTo> = TFrom extends TTo ? true : never;

/** Server responses must satisfy the DTOs the client returns. */
export type ReflectiveApiResponseContract = [
  Fits<Schemas['Page_TopicSummaryOut_'], PaginatedResult<ReflectiveTopicSummaryDTO>>,
  Fits<Schemas['ChapterPageOut'], TopicChapterPageDTO>,
  Fits<Schemas['McqQuizSessionOut'], ReflectiveMcqQuizSessionDTO>,
  Fits<Schemas['McqQuizResultOut'], McqQuizSubmissionResultDTO>,
  Fits<Schemas['SubjectiveQuestionOut'][], ReadonlyArray<ReflectiveSubjectiveQuestionDTO>>,
  Fits<Schemas['GradeOut'], ReflectiveSubjectiveGradeResultDTO>,
  Fits<Schemas['KeywordOut'][], ReadonlyArray<ReflectiveKeywordDTO>>,
  Fits<Schemas['ExtractorComparisonOut'], ExtractorComparisonDTO>,
  Fits<Schemas['IngestAcceptedOut'], IngestTopicAcceptedDTO>,
  Fits<Schemas['IngestionEventOut'], IngestionProgressEvent>,
  Fits<Schemas['McqAvailabilityOut'], ReflectiveMcqAvailabilityDTO>,
  Fits<Schemas['TopicProgressOut'], ReflectiveTopicProgressDTO>,
  Fits<Schemas['TopicProgressOut'][], ReadonlyArray<ReflectiveTopicProgressDTO>>,
];

/** Client request bodies must satisfy what the server accepts. */
export type ReflectiveApiRequestContract = [
  Fits<IngestTopicInput, Schemas['IngestTopicIn']>,
  Fits<{ readonly maxParagraphIndex: number; readonly count?: number }, Schemas['McqQuizCreateIn']>,
  Fits<{ readonly answers: ReadonlyArray<McqAnswerSubmissionItem> }, Schemas['McqQuizSubmitIn']>,
  Fits<{ readonly userAnswer: string }, Schemas['GradeIn']>,
  Fits<{ readonly approved: boolean }, Schemas['KeywordCurateIn']>,
  Fits<{ readonly prompt?: string; readonly approved: boolean }, Schemas['QuestionCurateIn']>,
];
