import type {
  DataAccessError,
  IReflectiveLearningService,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';

/** Builds a non-retryable `DataAccessError` with the given message. */
export function dataError(message: string, code: DataAccessError['code'] = 'INTERNAL'): DataAccessError {
  return { code, message, retryable: false };
}

/** Resolves to a failed result. */
export async function fail<T>(message: string): Promise<Result<T, DataAccessError>> {
  return err(dataError(message));
}

const unexpected = (name: string) => async () => err(dataError(`unexpected call: ${name}`));

/**
 * Creates an `IReflectiveLearningService` whose methods fail with
 * `unexpected call` unless overridden, so each test stubs only what it uses.
 */
export function createFakeService(
  overrides: Partial<IReflectiveLearningService> = {},
): IReflectiveLearningService {
  return {
    ingestTopic: unexpected('ingestTopic'),
    subscribeIngestionEvents: unexpected('subscribeIngestionEvents'),
    listTopics: unexpected('listTopics'),
    getChapters: unexpected('getChapters'),
    getMcqAvailability: unexpected('getMcqAvailability'),
    createMcqQuiz: unexpected('createMcqQuiz'),
    submitMcqQuiz: unexpected('submitMcqQuiz'),
    listProgress: unexpected('listProgress'),
    getTopicProgress: unexpected('getTopicProgress'),
    completeChapter: unexpected('completeChapter'),
    listSubjectiveQuestions: unexpected('listSubjectiveQuestions'),
    gradeSubjectiveAnswer: unexpected('gradeSubjectiveAnswer'),
    listKeywordsForCuration: unexpected('listKeywordsForCuration'),
    curateKeyword: unexpected('curateKeyword'),
    curateSubjectiveQuestion: unexpected('curateSubjectiveQuestion'),
    compareExtractors: unexpected('compareExtractors'),
    ...overrides,
  };
}

/** Resolves to a successful result. */
export async function okAsync<T>(value: T): Promise<Result<T, DataAccessError>> {
  return ok(value);
}

/** A promise with its resolver exposed, for ordering concurrent requests in tests. */
export function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}
