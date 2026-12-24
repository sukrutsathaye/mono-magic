import type { Result } from '@mono-magic/utils-ts-core';
import { describe, expect, it } from 'vitest';
import type { IAuthProvider } from '../auth/auth.interface.js';
import type { ICacheProvider, IDistributedLock } from '../caching/cache.interface.js';
import type { DataAccessError, QuerySpec } from '../common/query.interface.js';
import type { IPaymentProvider } from '../payments/payment.interface.js';
import {
  roundtripAuthSessionProto,
  roundtripCacheEntryProto,
  roundtripCacheStatsProto,
  roundtripDataAccessErrorProto,
  roundtripLockLeaseProto,
  roundtripMcqQuestionProto,
  roundtripMoneyProto,
  roundtripPaymentIntentProto,
  roundtripPresenceStateProto,
  roundtripQuerySpecProto,
  roundtripRealtimeEnvelopeProto,
  roundtripSignedUrlResponseProto,
  roundtripStorageObjectMetaProto,
  roundtripSubjectiveGradeResultProto,
  roundtripTopicRecordProto,
  roundtripUserClaimsProto,
} from '../proto/proto-codecs.js';
import type { IRealtimeProvider, RealtimeEnvelope } from '../realtime/realtime.interface.js';
import type { IReflectiveLearningService } from '../reflective/reflective-learning.interface.js';
import type { IDataRepository } from '../repository/repository.interface.js';
import type { IStorageProvider } from '../storage/storage.interface.js';

/**
 * Base entity shape required by {@link runDataRepositoryContractTests}.
 */
export interface ContractTestEntity {
  readonly id: string;
  readonly name: string;
  readonly score: number;
}

/**
 * Unwraps a {@link Result} in contract tests, failing with a descriptive error if `ok` is `false`.
 */
export function expectOk<T>(result: Result<T, DataAccessError>): T {
  if (!result.ok) {
    throw new Error(`Expected ok result, got ${result.error.code}: ${result.error.message}`);
  }
  return result.value;
}

/**
 * Shared Liskov Substitution compliance suite for {@link IDataRepository} adapters.
 */
export function runDataRepositoryContractTests(
  createRepository: () => Promise<IDataRepository<ContractTestEntity, string>>,
): void {
  describe('IDataRepository Contract Compliance', () => {
    it('performs create, findById, update, findMany, transaction, and delete', async () => {
      const repo = await createRepository();

      const created = expectOk(await repo.create({ name: 'Alpha', score: 10 }));
      const found = expectOk(await repo.findById(created.id));
      expect(found).toEqual(created);

      const updated = expectOk(await repo.update(created.id, { score: 25 }));
      expect(updated.score).toBe(25);

      const querySpec: QuerySpec<ContractTestEntity> = {
        filters: [{ field: 'name', operator: 'eq', value: 'Alpha' }],
        limit: 10,
      };
      const roundtrippedQuery = roundtripQuerySpecProto(querySpec);
      expect(roundtrippedQuery.filters).toEqual(querySpec.filters);
      expect(roundtrippedQuery.limit).toBe(querySpec.limit);

      const listed = expectOk(await repo.findMany(roundtrippedQuery));
      expect(listed.items.length).toBeGreaterThanOrEqual(1);

      const txResult = expectOk(
        await repo.transaction(async (txRepo) => txRepo.findById(created.id)),
      );
      expect(txResult).toEqual(updated);

      expectOk(await repo.delete(created.id));

      const missing = expectOk(await repo.findById(created.id));
      expect(missing).toBeNull();
    });
  });
}

/**
 * Options for {@link runAuthProviderContractTests}.
 */
export interface AuthContractOptions {
  /**
   * Email used for sign-up and sign-in. Live backends keep users between runs,
   * so integration suites pass a unique address per run.
   * @defaultValue `'contract@example.com'`
   */
  readonly email?: string;
}

/**
 * Shared Liskov Substitution compliance suite for {@link IAuthProvider} adapters.
 */
export function runAuthProviderContractTests(
  createAuthProvider: () => Promise<IAuthProvider>,
  options: AuthContractOptions = {},
): void {
  const email = options.email ?? 'contract@example.com';
  describe('IAuthProvider Contract Compliance', () => {
    it('supports signUp, signIn, getCurrentSession, verifyToken, refreshToken, and signOut', async () => {
      const auth = await createAuthProvider();
      const events: Array<unknown> = [];
      const unsubscribe = auth.onAuthStateChanged((session) => {
        events.push(session);
      });

      const signedUp = expectOk(
        await auth.signUpWithEmail({
          email,
          password: 'StrongPassword123!',
          displayName: 'Contract User',
        }),
      );
      expect(roundtripAuthSessionProto(signedUp)).toEqual(signedUp);

      const session = expectOk(await auth.getCurrentSession());
      expect(session?.user.email).toBe(email);

      const verified = expectOk(await auth.verifyToken(signedUp.accessToken));
      expect(verified.email).toBe(email);
      expect(roundtripUserClaimsProto(verified)).toEqual(verified);

      const refreshed = expectOk(await auth.refreshToken(signedUp.refreshToken));
      expect(refreshed.accessToken).toBeTruthy();

      expectOk(await auth.signOut());

      const afterOut = expectOk(await auth.getCurrentSession());
      expect(afterOut).toBeNull();

      const signedIn = expectOk(
        await auth.signInWithEmail({
          email,
          password: 'StrongPassword123!',
        }),
      );
      expect(signedIn.user.email).toBe(email);

      unsubscribe();
      expect(events.length).toBeGreaterThanOrEqual(1);
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link IStorageProvider} adapters.
 */
export function runStorageProviderContractTests(
  createStorageProvider: () => Promise<IStorageProvider>,
): void {
  describe('IStorageProvider Contract Compliance', () => {
    it('supports upload, download, getSignedUrl, list, and delete', async () => {
      const storage = await createStorageProvider();
      const key = 'contracts/sample.txt';
      const payload = new TextEncoder().encode('hello contract');

      const uploaded = expectOk(
        await storage.upload(key, payload, { contentType: 'text/plain' }),
      );
      expect(uploaded.key).toBe(key);
      expect(roundtripStorageObjectMetaProto(uploaded)).toEqual(uploaded);

      const downloaded = expectOk(await storage.download(key));
      expect(new TextDecoder().decode(downloaded)).toBe('hello contract');

      const signedUrl = expectOk(
        await storage.getSignedUrl(key, { expiresInSeconds: 60, action: 'read' }),
      );
      // Real backends URL-encode the object path (e.g. `contracts%2Fsample.txt`).
      expect(decodeURIComponent(signedUrl.url)).toContain(key);
      expect(roundtripSignedUrlResponseProto(signedUrl)).toEqual(signedUrl);

      const listed = expectOk(await storage.list('contracts/'));
      expect(listed.items.some((item) => item.key === key)).toBe(true);

      expectOk(await storage.delete(key));
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link IRealtimeProvider} adapters.
 */
export function runRealtimeProviderContractTests(
  createRealtimeProvider: () => Promise<IRealtimeProvider>,
): void {
  describe('IRealtimeProvider Contract Compliance', () => {
    it('supports subscribe, publish, presence, unsubscribe, and proto wire roundtrip', async () => {
      const realtime = await createRealtimeProvider();
      const channel = 'contract-realtime-room';
      const received: Array<RealtimeEnvelope<{ readonly text: string; readonly seq: number }>> = [];

      const unsubscribe = expectOk(
        await realtime.subscribe<{ readonly text: string; readonly seq: number }>(
          channel,
          (envelope) => {
            received.push(envelope);
          },
        ),
      );

      expectOk(await realtime.publish(channel, 'contract.ping', { text: 'hello realtime', seq: 1 }));
      expect(received.length).toBe(1);
      expect(received[0]?.channel).toBe(channel);
      expect(received[0]?.event).toBe('contract.ping');
      expect(received[0]?.payload).toEqual({ text: 'hello realtime', seq: 1 });
      if (received[0]) {
        expect(roundtripRealtimeEnvelopeProto(received[0])).toEqual(received[0]);
      }

      const presence = expectOk(await realtime.presence(channel));
      expect(Array.isArray(presence)).toBe(true);
      for (const state of presence) {
        expect(roundtripPresenceStateProto(state, channel)).toEqual(state);
      }

      await unsubscribe();
      expectOk(await realtime.publish(channel, 'contract.ping', { text: 'after unsub', seq: 2 }));
      expect(received.length).toBe(1);
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link IPaymentProvider} adapters.
 */
export function runPaymentProviderContractTests(
  createPaymentProvider: () => Promise<IPaymentProvider>,
): void {
  describe('IPaymentProvider Contract Compliance', () => {
    it('supports create, get, confirm, refund, error handling, and proto wire roundtrip', async () => {
      const payments = await createPaymentProvider();

      const created = expectOk(
        await payments.createPaymentIntent({
          amount: { amountMinor: 2500, currency: 'USD' },
          metadata: { orderId: 'contract-order-1' },
        }),
      );
      expect(created.id).toBeTruthy();
      expect(roundtripMoneyProto(created.amount)).toEqual(created.amount);
      expect(roundtripPaymentIntentProto(created)).toEqual(created);

      const fetched = expectOk(await payments.getPaymentIntent(created.id));
      expect(fetched).toEqual(created);

      const confirmed = expectOk(await payments.confirmPaymentIntent(created.id));
      expect(confirmed.status).toBe('succeeded');
      expect(roundtripPaymentIntentProto(confirmed)).toEqual(confirmed);

      const refunded = expectOk(await payments.refundPayment(created.id));
      expect(refunded.status).toBe('refunded');
      expect(roundtripPaymentIntentProto(refunded)).toEqual(refunded);

      const missing = await payments.getPaymentIntent('pi_contract_missing');
      expect(missing.ok).toBe(false);
      if (!missing.ok) {
        expect(roundtripDataAccessErrorProto(missing.error).code).toBe(missing.error.code);
      }
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link IReflectiveLearningService} adapters.
 */
export function runReflectiveLearningServiceContractTests(
  createService: () => Promise<IReflectiveLearningService>,
): void {
  describe('IReflectiveLearningService Contract Compliance', () => {
    it('supports topic ingestion, SSE events, chapters, MCQ & subjective quizzes, curation, and diagnostics', async () => {
      const service = await createService();

      const accepted = expectOk(
        await service.ingestTopic({
          title: 'Black Hole',
          sourceKind: 'wikipedia',
        }),
      );
      expect(accepted.topicId).toBeTruthy();

      const events: string[] = [];
      const unsubscribe = expectOk(
        await service.subscribeIngestionEvents(accepted.topicId, (ev) => {
          events.push(ev.status);
        }),
      );
      unsubscribe();
      expect(events.length).toBeGreaterThanOrEqual(1);

      const topics = expectOk(await service.listTopics({ limit: 10 }));
      expect(topics.items.length).toBeGreaterThanOrEqual(1);
      if (topics.items[0]) {
        expect(roundtripTopicRecordProto(topics.items[0]).title).toBe(topics.items[0].title);
      }

      const chapter = expectOk(await service.getChapters(accepted.topicId, 1, 10));
      expect(chapter.topicId).toBe(accepted.topicId);
      expect(chapter.paragraphs.length).toBeGreaterThanOrEqual(1);

      const quiz = expectOk(await service.createMcqQuiz(accepted.topicId, 9, 2));
      expect(quiz.questions.length).toBeGreaterThanOrEqual(1);

      const firstQuestion = quiz.questions[0];
      expect(roundtripMcqQuestionProto(firstQuestion).prompt).toBe(firstQuestion.prompt);

      const submission = expectOk(
        await service.submitMcqQuiz(quiz.sessionId, [
          {
            questionId: firstQuestion.id,
            selectedAnswer: firstQuestion.options[0]?.text ?? '',
          },
        ]),
      );
      expect(submission.totalCount).toBe(1);

      const subjQuestions = expectOk(await service.listSubjectiveQuestions(accepted.topicId));
      expect(subjQuestions.length).toBeGreaterThanOrEqual(1);

      const graded = expectOk(
        await service.gradeSubjectiveAnswer(
          subjQuestions[0].id,
          'A black hole is a region of spacetime where gravity prevents anything from escaping.',
        ),
      );
      expect(graded.questionId).toBe(subjQuestions[0].id);
      expect(graded.similarityScore).toBeGreaterThanOrEqual(0);
      expect(roundtripSubjectiveGradeResultProto(graded).similarityScore).toBeCloseTo(
        graded.similarityScore,
        6,
      );

      const keywords = expectOk(await service.listKeywordsForCuration(accepted.topicId));
      expect(keywords.length).toBeGreaterThanOrEqual(1);

      const curatedKw = expectOk(
        await service.curateKeyword(accepted.topicId, keywords[0].id, true),
      );
      expect(curatedKw.approved).toBe(true);

      const curatedSq = expectOk(
        await service.curateSubjectiveQuestion(accepted.topicId, subjQuestions[0].id, {
          prompt: 'What is a Black Hole?',
          approved: true,
        }),
      );
      expect(curatedSq.approved).toBe(true);

      const comparison = expectOk(await service.compareExtractors(accepted.topicId));
      expect(comparison.topicId).toBe(accepted.topicId);
    });

    it('tracks MCQ availability, chapters completed and the overall score', async () => {
      const service = await createService();
      const { topicId } = expectOk(await service.ingestTopic({ title: 'Progress Topic' }));

      const before = expectOk(await service.getMcqAvailability(topicId, 9));
      expect(before.topicId).toBe(topicId);
      expect(before.unseenCount).toBeLessThanOrEqual(before.totalCount);

      const empty = expectOk(await service.getTopicProgress(topicId));
      expect(empty.chaptersCompleted).toEqual([]);
      expect(empty.quizzesTaken).toBe(0);

      expectOk(await service.completeChapter(topicId, 1));
      const progress = expectOk(await service.completeChapter(topicId, 1));
      expect(progress.chaptersCompleted).toEqual([1]);

      const quiz = expectOk(await service.createMcqQuiz(topicId, 9));
      const question = quiz.questions[0];
      expectOk(
        await service.submitMcqQuiz(quiz.sessionId, [
          { questionId: question.id, selectedAnswer: question.options[0]?.text ?? '' },
        ]),
      );
      const scored = expectOk(await service.getTopicProgress(topicId));
      expect(scored.quizzesTaken).toBe(1);
      expect(scored.answeredCount).toBeGreaterThanOrEqual(1);
      expect(scored.scorePercent).toBeGreaterThanOrEqual(0);

      const after = expectOk(await service.getMcqAvailability(topicId, 9));
      expect(after.unseenCount).toBeLessThan(before.unseenCount);

      const listed = expectOk(await service.listProgress());
      expect(listed.some((p) => p.topicId === topicId)).toBe(true);
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link ICacheProvider} adapters.
 */
export function runCacheProviderContractTests(
  createProvider: () => Promise<ICacheProvider>,
): void {
  describe('ICacheProvider Contract Compliance', () => {
    it('supports set, get, exists, getEntry, delete, clear, stats, and proto roundtrips', async () => {
      const cache = await createProvider();

      // Miss on absent key increments misses
      expect(expectOk(await cache.get<string>('missing:key'))).toBeNull();
      expect(expectOk(await cache.exists('missing:key'))).toBe(false);
      expect(expectOk(await cache.getEntry('missing:key'))).toBeNull();

      // Set & get structured JSON value
      const entry = expectOk(
        await cache.set('user:42', { role: 'teacher', active: true }, { ttlSeconds: 60 }),
      );
      expect(entry.key).toBe('user:42');
      expect(entry.ttlSeconds).toBe(60);
      expect(roundtripCacheEntryProto(entry)).toEqual(entry);

      expect(expectOk(await cache.exists('user:42'))).toBe(true);
      const value = expectOk(await cache.get<{ role: string; active: boolean }>('user:42'));
      expect(value).toEqual({ role: 'teacher', active: true });

      const fetchedEntry = expectOk(await cache.getEntry('user:42'));
      expect(fetchedEntry).not.toBeNull();
      if (fetchedEntry) {
        expect(roundtripCacheEntryProto(fetchedEntry).key).toBe('user:42');
      }

      // Stats reflect hit, miss, and keyCount
      const stats = expectOk(await cache.getStats());
      expect(stats.hits).toBeGreaterThanOrEqual(1);
      expect(stats.misses).toBeGreaterThanOrEqual(1);
      expect(stats.keyCount).toBeGreaterThanOrEqual(1);
      expect(roundtripCacheStatsProto(stats)).toEqual(stats);

      // Delete existing vs missing key
      expect(expectOk(await cache.delete('user:42'))).toBe(true);
      expect(expectOk(await cache.delete('user:42'))).toBe(false);
      expect(expectOk(await cache.exists('user:42'))).toBe(false);

      // Clear empties namespace
      expectOk(await cache.set('temp:1', 'a'));
      expectOk(await cache.set('temp:2', 'b'));
      expectOk(await cache.clear());
      expect(expectOk(await cache.exists('temp:1'))).toBe(false);
      expect(expectOk(await cache.exists('temp:2'))).toBe(false);

      // Empty key rejected with VALIDATION
      const invalid = await cache.set('   ', 'bad');
      expect(invalid.ok).toBe(false);
      if (!invalid.ok) {
        expect(invalid.error.code).toBe('VALIDATION');
        expect(roundtripDataAccessErrorProto(invalid.error).code).toBe('VALIDATION');
      }
    });
  });
}

/**
 * Shared Liskov Substitution compliance suite for {@link IDistributedLock} adapters.
 */
export function runDistributedLockContractTests(
  createLock: () => Promise<IDistributedLock>,
): void {
  describe('IDistributedLock Contract Compliance', () => {
    it('supports acquire, contention CONFLICT, renew, fencing token enforcement, release, and re-acquire', async () => {
      const lock = await createLock();

      expect(expectOk(await lock.isLocked('order:100'))).toBe(false);

      // Acquire lock
      const lease = expectOk(await lock.acquire('order:100', 5000));
      expect(lease.resourceKey).toBe('order:100');
      expect(lease.token).toBeTruthy();
      expect(lease.ttlMs).toBe(5000);
      expect(roundtripLockLeaseProto(lease)).toEqual(lease);
      expect(expectOk(await lock.isLocked('order:100'))).toBe(true);

      // Concurrent acquire returns CONFLICT
      const contested = await lock.acquire('order:100', 5000);
      expect(contested.ok).toBe(false);
      if (!contested.ok) {
        expect(contested.error.code).toBe('CONFLICT');
        expect(roundtripDataAccessErrorProto(contested.error).code).toBe('CONFLICT');
      }

      // Renew with valid fencing token succeeds
      const renewed = expectOk(await lock.renew(lease, 10000));
      expect(renewed.token).toBe(lease.token);
      expect(renewed.ttlMs).toBe(10000);

      // Wrong token cannot renew or release
      const forgedLease = { ...lease, token: 'forged-token' };
      const badRenew = await lock.renew(forgedLease, 5000);
      expect(badRenew.ok).toBe(false);
      if (!badRenew.ok) {
        expect(badRenew.error.code).toBe('FORBIDDEN');
      }

      const badRelease = await lock.release(forgedLease);
      expect(badRelease.ok).toBe(false);
      if (!badRelease.ok) {
        expect(badRelease.error.code).toBe('FORBIDDEN');
      }

      // Valid release frees lock and allows re-acquire
      expectOk(await lock.release(renewed));
      expect(expectOk(await lock.isLocked('order:100'))).toBe(false);

      // Releasing already-released lock returns NOT_FOUND
      const releaseAgain = await lock.release(renewed);
      expect(releaseAgain.ok).toBe(false);
      if (!releaseAgain.ok) {
        expect(releaseAgain.error.code).toBe('NOT_FOUND');
      }

      // Re-acquire succeeds with a fresh fencing token
      const secondLease = expectOk(await lock.acquire('order:100', 5000));
      expect(secondLease.token).toBeTruthy();
      expect(secondLease.token).not.toBe(lease.token);
      expectOk(await lock.release(secondLease));

      // Invalid TTL rejected with VALIDATION
      const invalidTtl = await lock.acquire('order:100', 0);
      expect(invalidTtl.ok).toBe(false);
      if (!invalidTtl.ok) {
        expect(invalidTtl.error.code).toBe('VALIDATION');
      }
    });
  });
}


