import { create, fromBinary, fromJson, toBinary, toJson } from '@bufbuild/protobuf';
import { describe, expect, it } from 'vitest';
import {
  aiPb,
  authPb,
  cachePb,
  errorsPb,
  fromProtoAuthSession,
  fromProtoDataAccessError,
  fromProtoMcqQuestion,
  fromProtoPaymentIntent,
  fromProtoPresenceState,
  fromProtoQuerySpec,
  fromProtoRealtimeEnvelope,
  fromProtoSignedUrlResponse,
  fromProtoStorageObjectMeta,
  fromProtoSubjectiveGradeResult,
  fromProtoTopicRecord,
  paginationPb,
  paymentsPb,
  realtimePb,
  reflectivePb,
  roundtripAuthSessionProto,
  roundtripDataAccessErrorProto,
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
  storagePb,
  toProtoTopicRecord,
} from '../../proto.js';

describe('Generated Protobuf wire contracts (@mono-magic/data-access-ts-interfaces/proto)', () => {
  it('round-trips CacheEntry over binary and JSON encodings', () => {
    const entry = create(cachePb.CacheEntrySchema, {
      key: 'session:42',
      value: '{"ok":true}',
      ttlSeconds: BigInt(300),
      createdAt: '2026-11-25T00:00:00Z',
    });

    const decoded = fromBinary(cachePb.CacheEntrySchema, toBinary(cachePb.CacheEntrySchema, entry));
    expect(decoded.key).toBe('session:42');
    expect(decoded.ttlSeconds).toBe(BigInt(300));

    const json = toJson(cachePb.CacheEntrySchema, entry);
    const fromJsonEntry = fromJson(cachePb.CacheEntrySchema, json);
    expect(fromJsonEntry.value).toBe('{"ok":true}');
  });

  it('round-trips LLMCompletionRequest and TopicRecord', () => {
    const req = create(aiPb.LLMCompletionRequestSchema, {
      model: 'gemini-2.5-flash',
      temperature: 0.2,
      maxTokens: 512,
      messages: [
        create(aiPb.ChatMessageSchema, {
          role: aiPb.ChatRole.USER,
          content: 'Summarize SOLID principles.',
        }),
      ],
    });
    const decodedReq = fromBinary(
      aiPb.LLMCompletionRequestSchema,
      toBinary(aiPb.LLMCompletionRequestSchema, req),
    );
    expect(decodedReq.model).toBe('gemini-2.5-flash');
    expect(decodedReq.messages[0]?.role).toBe(aiPb.ChatRole.USER);

    const topic = create(reflectivePb.TopicRecordSchema, {
      id: 'topic-1',
      title: 'Distributed Systems',
      sourceType: reflectivePb.ContentSourceType.WIKIPEDIA,
      chapterCount: 4,
      keywords: ['consensus', 'raft'],
    });
    const decodedTopic = fromBinary(
      reflectivePb.TopicRecordSchema,
      toBinary(reflectivePb.TopicRecordSchema, topic),
    );
    expect(decodedTopic.sourceType).toBe(reflectivePb.ContentSourceType.WIKIPEDIA);
    expect(decodedTopic.keywords).toEqual(['consensus', 'raft']);
  });
});

describe('Protobuf-ES v2 boundary codecs', () => {
  it('round-trips DataAccessError with structured details and optional fields', () => {
    const withDetails = roundtripDataAccessErrorProto({
      code: 'RATE_LIMITED',
      message: 'Too many requests',
      details: {
        retryAfterMs: 500,
        tags: ['burst', 'edge'],
        nested: { ok: true, count: BigInt(12), ignored: undefined },
        nil: null,
        sym: Symbol('x'),
      },
      retryable: true,
    });
    expect(withDetails).toEqual({
      code: 'RATE_LIMITED',
      message: 'Too many requests',
      details: {
        retryAfterMs: 500,
        tags: ['burst', 'edge'],
        nested: { ok: true, count: '12' },
        nil: null,
        sym: 'Symbol(x)',
      },
      retryable: true,
    });

    const minimal = roundtripDataAccessErrorProto({
      code: 'NOT_FOUND',
      message: 'Missing',
      retryable: false,
    });
    expect(minimal.details).toBeUndefined();
    expect(minimal.code).toBe('NOT_FOUND');

    const unspecified = fromProtoDataAccessError(
      create(errorsPb.DataAccessErrorSchema, {
        code: errorsPb.ErrorCode.UNSPECIFIED,
        message: 'Fallback',
        retryable: false,
      }),
    );
    expect(unspecified.code).toBe('INTERNAL');
  });

  it('round-trips QuerySpec with filters, sorting, and pagination options', () => {
    interface SampleRow {
      readonly name: string;
      readonly score: number;
    }

    const full = roundtripQuerySpecProto<SampleRow>({
      filters: [
        { field: 'name', operator: 'contains', value: 'Alpha' },
        { field: 'score', operator: 'gte', value: 10 },
      ],
      sort: [
        { field: 'score', direction: 'desc' },
        { field: 'name', direction: 'asc' },
      ],
      limit: 25,
      offset: 5,
      cursor: 'cursor-1',
    });
    expect(full).toEqual({
      filters: [
        { field: 'name', operator: 'contains', value: 'Alpha' },
        { field: 'score', operator: 'gte', value: 10 },
      ],
      sort: [
        { field: 'score', direction: 'desc' },
        { field: 'name', direction: 'asc' },
      ],
      limit: 25,
      offset: 5,
      cursor: 'cursor-1',
    });

    const empty = roundtripQuerySpecProto<SampleRow>({});
    expect(empty).toEqual({
      filters: undefined,
      sort: undefined,
      limit: undefined,
      offset: undefined,
      cursor: undefined,
    });

    const missingFilterVal = fromProtoQuerySpec<SampleRow>(
      create(paginationPb.QuerySpecSchema, {
        filters: [create(paginationPb.FilterSpecSchema, { field: 'name' })],
      }),
    );
    expect(missingFilterVal.filters?.[0]).toEqual({
      field: 'name',
      operator: 'eq',
      value: null,
    });
  });

  it('round-trips UserClaims and AuthSession including empty/default fields', () => {
    const claims = roundtripUserClaimsProto({
      userId: 'usr-1',
      email: 'ada@example.com',
      displayName: 'Ada Lovelace',
      roles: ['admin', 'member'],
      customClaims: { orgId: 'org-9', tier: 2 },
    });
    expect(claims).toEqual({
      userId: 'usr-1',
      email: 'ada@example.com',
      displayName: 'Ada Lovelace',
      roles: ['admin', 'member'],
      customClaims: { orgId: 'org-9', tier: 2 },
    });

    const minClaims = roundtripUserClaimsProto({ userId: 'usr-2', roles: [] });
    expect(minClaims.email).toBeUndefined();
    expect(minClaims.displayName).toBeUndefined();
    expect(minClaims.customClaims).toBeUndefined();

    const expiresAtEpochMs = 1_770_000_000_000;
    const session = roundtripAuthSessionProto({
      accessToken: 'jwt-access',
      refreshToken: 'jwt-refresh',
      expiresAtEpochMs,
      user: claims,
    });
    expect(session).toEqual({
      accessToken: 'jwt-access',
      refreshToken: 'jwt-refresh',
      expiresAtEpochMs,
      user: claims,
    });

    const emptySession = fromProtoAuthSession(create(authPb.AuthSessionSchema, {}));
    expect(emptySession).toEqual({
      accessToken: '',
      refreshToken: undefined,
      expiresAtEpochMs: 0,
      user: { userId: '', roles: [] },
    });
  });

  it('round-trips StorageObjectMeta and SignedUrlResponse', () => {
    const meta = roundtripStorageObjectMetaProto({
      key: 'docs/report.pdf',
      sizeBytes: 4096,
      contentType: 'application/pdf',
      etag: '"etag-123"',
      updatedAtEpochMs: 1_760_000_000_000,
      metadata: { author: 'ada' },
    });
    expect(meta).toEqual({
      key: 'docs/report.pdf',
      sizeBytes: 4096,
      contentType: 'application/pdf',
      etag: '"etag-123"',
      updatedAtEpochMs: 1_760_000_000_000,
      metadata: { author: 'ada' },
    });

    const emptyMeta = fromProtoStorageObjectMeta(create(storagePb.StorageObjectMetaSchema, {}));
    expect(emptyMeta.etag).toBeUndefined();
    expect(emptyMeta.metadata).toBeUndefined();
    expect(emptyMeta.updatedAtEpochMs).toBe(0);

    const signedUrl = roundtripSignedUrlResponseProto({
      url: 'https://storage.example.com/docs/report.pdf?sig=abc',
      expiresAtEpochMs: 1_760_000_060_000,
    });
    expect(signedUrl).toEqual({
      url: 'https://storage.example.com/docs/report.pdf?sig=abc',
      expiresAtEpochMs: 1_760_000_060_000,
    });

    const emptySigned = fromProtoSignedUrlResponse(create(storagePb.SignedUrlResponseSchema, {}));
    expect(emptySigned.expiresAtEpochMs).toBe(0);
  });

  it('round-trips RealtimeEnvelope and PresenceState', () => {
    const envelope = roundtripRealtimeEnvelopeProto({
      channel: 'room-42',
      event: 'cursor.moved',
      payload: { x: 120, y: 80 },
      sentAtEpochMs: 1_765_000_000_000,
      senderId: 'user-7',
    });
    expect(envelope).toEqual({
      channel: 'room-42',
      event: 'cursor.moved',
      payload: { x: 120, y: 80 },
      sentAtEpochMs: 1_765_000_000_000,
      senderId: 'user-7',
    });

    const emptyEnvelope = fromProtoRealtimeEnvelope(create(realtimePb.RealtimeEnvelopeSchema, {}));
    expect(emptyEnvelope.payload).toBeNull();
    expect(emptyEnvelope.senderId).toBeUndefined();
    expect(emptyEnvelope.sentAtEpochMs).toBe(0);

    const presence = roundtripPresenceStateProto(
      {
        userId: 'user-7',
        status: 'online',
        updatedAtEpochMs: 1_765_000_005_000,
        metadata: { view: 'editor' },
      },
      'room-42',
    );
    expect(presence).toEqual({
      userId: 'user-7',
      status: 'online',
      updatedAtEpochMs: 1_765_000_005_000,
      metadata: { view: 'editor' },
    });

    const emptyPresence = fromProtoPresenceState(create(realtimePb.PresenceStateSchema, {}));
    expect(emptyPresence.updatedAtEpochMs).toBe(0);
    expect(emptyPresence.metadata).toBeUndefined();
  });

  it('round-trips Money and PaymentIntent across statuses', () => {
    const money = roundtripMoneyProto({ amountMinor: 2599, currency: 'USD' });
    expect(money).toEqual({ amountMinor: 2599, currency: 'USD' });

    const intent = roundtripPaymentIntentProto({
      id: 'pi_100',
      amount: { amountMinor: 2599, currency: 'USD' },
      status: 'succeeded',
      clientSecret: 'secret_abc',
      metadata: { orderId: 'ord-9' },
    });
    expect(intent).toEqual({
      id: 'pi_100',
      amount: { amountMinor: 2599, currency: 'USD' },
      status: 'succeeded',
      clientSecret: 'secret_abc',
      metadata: { orderId: 'ord-9' },
    });

    const emptyIntent = fromProtoPaymentIntent(create(paymentsPb.PaymentIntentSchema, {}));
    expect(emptyIntent).toEqual({
      id: '',
      amount: { amountMinor: 0, currency: '' },
      status: 'requires_payment_method',
      clientSecret: undefined,
      metadata: undefined,
    });
  });

  it('round-trips Reflective TopicRecord, McqQuestion, and SubjectiveGradeResult', () => {
    const topic = roundtripTopicRecordProto(
      {
        id: 'topic-1',
        title: 'Black Hole',
        slug: 'black-hole',
        sourceKind: 'wikipedia',
        paragraphCount: 24,
        keywordCount: 8,
        approvedKeywordCount: 5,
        status: 'ready',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
      { keywords: ['event horizon', 'singularity'] },
    );
    expect(topic).toEqual({
      id: 'topic-1',
      title: 'Black Hole',
      slug: 'black-hole',
      sourceKind: 'wikipedia',
      paragraphCount: 24,
      keywordCount: 8,
      approvedKeywordCount: 5,
      status: 'ready',
      updatedAt: '2026-12-01T00:00:00.000Z',
    });

    const protoTopic = toProtoTopicRecord({ ...topic, sourceKind: 'pdf' });
    expect(protoTopic.sourceType).toBe(reflectivePb.ContentSourceType.BOOK);
    expect(protoTopic.chapterCount).toBe(3);

    const decodedTopicDefaults = fromProtoTopicRecord(
      create(reflectivePb.TopicRecordSchema, {
        id: 'topic-2',
        title: 'Quantum Mechanics!',
        sourceType: reflectivePb.ContentSourceType.MARKDOWN,
        chapterCount: 2,
        keywords: ['wavefunction'],
      }),
    );
    expect(decodedTopicDefaults.slug).toBe('quantum-mechanics');
    expect(decodedTopicDefaults.sourceKind).toBe('markdown');
    expect(decodedTopicDefaults.paragraphCount).toBe(20);
    expect(decodedTopicDefaults.keywordCount).toBe(1);

    const mcq = roundtripMcqQuestionProto(
      {
        id: 'mcq-1',
        paragraphIndex: 3,
        keyword: 'spacetime',
        prompt: 'A black hole bends ____.',
        options: [
          { id: 'opt-1', text: 'spacetime' },
          { id: 'opt-2', text: 'vacuum' },
        ],
      },
      {
        correctIndex: 0,
        bloomLevel: reflectivePb.BloomLevel.UNDERSTAND,
        explanation: 'Mass curves spacetime.',
      },
    );
    expect(mcq).toEqual({
      id: 'mcq-1',
      paragraphIndex: 3,
      keyword: 'spacetime',
      prompt: 'A black hole bends ____.',
      options: [
        { id: 'opt-1', text: 'spacetime' },
        { id: 'opt-2', text: 'vacuum' },
      ],
    });

    const defaultMcq = fromProtoMcqQuestion(create(reflectivePb.McqQuestionSchema, { id: 'm0' }));
    expect(defaultMcq.paragraphIndex).toBe(0);
    expect(defaultMcq.keyword).toBe('');

    const gradedCorrect = roundtripSubjectiveGradeResultProto({
      questionId: 'sq-1',
      similarityScore: 0.92,
      band: 'correct',
      referenceAnswer: 'Mass warps spacetime.',
      feedback: 'Clear and accurate.',
    });
    expect(gradedCorrect).toEqual({
      questionId: 'sq-1',
      similarityScore: 0.92,
      band: 'correct',
      referenceAnswer: 'Mass warps spacetime.',
      feedback: 'Clear and accurate.',
    });

    expect(
      fromProtoSubjectiveGradeResult(
        create(reflectivePb.SubjectiveGradeResultSchema, { semanticSimilarity: 0.7, finalScore: 0.7 }),
      ).band,
    ).toBe('likely_ok');
    expect(
      fromProtoSubjectiveGradeResult(
        create(reflectivePb.SubjectiveGradeResultSchema, { semanticSimilarity: 0.45, finalScore: 0.45 }),
      ).band,
    ).toBe('likely_wrong');
    expect(
      fromProtoSubjectiveGradeResult(
        create(reflectivePb.SubjectiveGradeResultSchema, { semanticSimilarity: 0.1, finalScore: 0.1 }),
      ).band,
    ).toBe('wrong');
  });
});

