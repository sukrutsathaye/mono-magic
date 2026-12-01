import {
  create,
  fromBinary,
  fromJson,
  toBinary,
  toJson,
  type DescMessage,
  type JsonObject,
  type JsonValue,
  type MessageShape,
} from '@bufbuild/protobuf';
import { timestampFromMs, timestampMs, ValueSchema } from '@bufbuild/protobuf/wkt';
import {
  authPb,
  cachePb,
  errorsPb,
  paginationPb,
  paymentsPb,
  realtimePb,
  reflectivePb,
  storagePb,
} from '@mono-magic/proto-contracts';
import type { ErrorCode } from '@mono-magic/utils-ts-core';
import type { AuthSession, UserClaims } from '../auth/auth.interface.js';
import type { CacheEntry, CacheStats, LockLease } from '../caching/cache.interface.js';
import type {
  DataAccessError,
  FilterOperator,
  FilterSpec,
  QuerySpec,
  SortDirection,
  SortSpec,
} from '../common/query.interface.js';
import type { Money, PaymentIntent, PaymentStatus } from '../payments/payment.interface.js';
import type { PresenceState, RealtimeEnvelope } from '../realtime/realtime.interface.js';
import type {
  ReflectiveGradeBand,
  ReflectiveMcqQuestionDTO,
  ReflectiveSourceKind,
  ReflectiveSubjectiveGradeResultDTO,
  ReflectiveTopicSummaryDTO,
} from '../reflective/reflective-learning.interface.js';
import type { SignedUrlResponse, StorageObjectMeta } from '../storage/storage.interface.js';

/**
 * Performs a binary protobuf encode + decode roundtrip for any Protobuf-ES v2 message schema.
 */
export function roundtripProtoMessage<TDesc extends DescMessage>(
  schema: TDesc,
  message: MessageShape<TDesc>,
): MessageShape<TDesc> {
  return fromBinary(schema, toBinary(schema, message));
}

function toJsonValue(input: unknown): JsonValue {
  if (
    input === null ||
    typeof input === 'string' ||
    typeof input === 'number' ||
    typeof input === 'boolean'
  ) {
    return input;
  }
  if (typeof input === 'bigint') {
    return input.toString();
  }
  if (Array.isArray(input)) {
    return input.map((item) => toJsonValue(item));
  }
  if (typeof input === 'object') {
    const out: Record<string, JsonValue> = {};
    for (const [key, value] of Object.entries(input)) {
      if (value !== undefined) {
        out[key] = toJsonValue(value);
      }
    }
    return out;
  }
  return String(input);
}

function toJsonObject(input: Readonly<Record<string, unknown>>): JsonObject {
  const out: JsonObject = {};
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      out[key] = toJsonValue(value);
    }
  }
  return out;
}

function recordFromStringMap(
  map: Readonly<Record<string, string>>,
): Readonly<Record<string, string>> | undefined {
  const entries = Object.entries(map);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

// ---------------------------------------------------------------------------
// Common: DataAccessError & QuerySpec
// ---------------------------------------------------------------------------

const ERROR_CODE_TO_PROTO: Readonly<Record<ErrorCode, errorsPb.ErrorCode>> = {
  VALIDATION: errorsPb.ErrorCode.VALIDATION,
  NOT_FOUND: errorsPb.ErrorCode.NOT_FOUND,
  UNAUTHORIZED: errorsPb.ErrorCode.UNAUTHORIZED,
  FORBIDDEN: errorsPb.ErrorCode.FORBIDDEN,
  CONFLICT: errorsPb.ErrorCode.CONFLICT,
  RATE_LIMITED: errorsPb.ErrorCode.RATE_LIMITED,
  TIMEOUT: errorsPb.ErrorCode.TIMEOUT,
  UNAVAILABLE: errorsPb.ErrorCode.UNAVAILABLE,
  INTERNAL: errorsPb.ErrorCode.INTERNAL,
};

const PROTO_TO_ERROR_CODE: Readonly<Record<errorsPb.ErrorCode, ErrorCode>> = {
  [errorsPb.ErrorCode.UNSPECIFIED]: 'INTERNAL',
  [errorsPb.ErrorCode.VALIDATION]: 'VALIDATION',
  [errorsPb.ErrorCode.NOT_FOUND]: 'NOT_FOUND',
  [errorsPb.ErrorCode.UNAUTHORIZED]: 'UNAUTHORIZED',
  [errorsPb.ErrorCode.FORBIDDEN]: 'FORBIDDEN',
  [errorsPb.ErrorCode.CONFLICT]: 'CONFLICT',
  [errorsPb.ErrorCode.RATE_LIMITED]: 'RATE_LIMITED',
  [errorsPb.ErrorCode.TIMEOUT]: 'TIMEOUT',
  [errorsPb.ErrorCode.UNAVAILABLE]: 'UNAVAILABLE',
  [errorsPb.ErrorCode.INTERNAL]: 'INTERNAL',
};

/**
 * Encodes a {@link DataAccessError} into a Protobuf-ES `monomagic.common.v1.DataAccessError`.
 */
export function toProtoDataAccessError(
  error: DataAccessError,
): MessageShape<typeof errorsPb.DataAccessErrorSchema> {
  return create(errorsPb.DataAccessErrorSchema, {
    code: ERROR_CODE_TO_PROTO[error.code],
    message: error.message,
    details: error.details ? toJsonObject(error.details) : undefined,
    retryable: error.retryable,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.common.v1.DataAccessError` into a {@link DataAccessError}.
 */
export function fromProtoDataAccessError(
  proto: MessageShape<typeof errorsPb.DataAccessErrorSchema>,
): DataAccessError {
  return {
    code: PROTO_TO_ERROR_CODE[proto.code],
    message: proto.message,
    details: proto.details ? { ...proto.details } : undefined,
    retryable: proto.retryable,
  };
}

/**
 * Round-trips a {@link DataAccessError} through protobuf binary serialization.
 */
export function roundtripDataAccessErrorProto(error: DataAccessError): DataAccessError {
  return fromProtoDataAccessError(
    roundtripProtoMessage(errorsPb.DataAccessErrorSchema, toProtoDataAccessError(error)),
  );
}

const FILTER_OP_TO_PROTO: Readonly<Record<FilterOperator, paginationPb.FilterOperator>> = {
  eq: paginationPb.FilterOperator.EQ,
  neq: paginationPb.FilterOperator.NEQ,
  in: paginationPb.FilterOperator.IN,
  gt: paginationPb.FilterOperator.GT,
  gte: paginationPb.FilterOperator.GTE,
  lt: paginationPb.FilterOperator.LT,
  lte: paginationPb.FilterOperator.LTE,
  contains: paginationPb.FilterOperator.CONTAINS,
};

const PROTO_TO_FILTER_OP: Readonly<Record<paginationPb.FilterOperator, FilterOperator>> = {
  [paginationPb.FilterOperator.UNSPECIFIED]: 'eq',
  [paginationPb.FilterOperator.EQ]: 'eq',
  [paginationPb.FilterOperator.NEQ]: 'neq',
  [paginationPb.FilterOperator.IN]: 'in',
  [paginationPb.FilterOperator.GT]: 'gt',
  [paginationPb.FilterOperator.GTE]: 'gte',
  [paginationPb.FilterOperator.LT]: 'lt',
  [paginationPb.FilterOperator.LTE]: 'lte',
  [paginationPb.FilterOperator.CONTAINS]: 'contains',
};

const SORT_DIR_TO_PROTO: Readonly<Record<SortDirection, paginationPb.SortDirection>> = {
  asc: paginationPb.SortDirection.ASC,
  desc: paginationPb.SortDirection.DESC,
};

const PROTO_TO_SORT_DIR: Readonly<Record<paginationPb.SortDirection, SortDirection>> = {
  [paginationPb.SortDirection.UNSPECIFIED]: 'asc',
  [paginationPb.SortDirection.ASC]: 'asc',
  [paginationPb.SortDirection.DESC]: 'desc',
};

/**
 * Encodes a {@link QuerySpec} into a Protobuf-ES `monomagic.common.v1.QuerySpec`.
 */
export function toProtoQuerySpec<T>(
  query: QuerySpec<T>,
): MessageShape<typeof paginationPb.QuerySpecSchema> {
  return create(paginationPb.QuerySpecSchema, {
    filters: (query.filters ?? []).map((filter) =>
      create(paginationPb.FilterSpecSchema, {
        field: filter.field,
        operator: FILTER_OP_TO_PROTO[filter.operator],
        value: fromJson(ValueSchema, toJsonValue(filter.value)),
      }),
    ),
    sort: (query.sort ?? []).map((sort) =>
      create(paginationPb.SortSpecSchema, {
        field: sort.field,
        direction: SORT_DIR_TO_PROTO[sort.direction],
      }),
    ),
    limit: query.limit ?? 0,
    offset: query.offset ?? 0,
    cursor: query.cursor ?? '',
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.common.v1.QuerySpec` into a {@link QuerySpec}.
 */
export function fromProtoQuerySpec<T = Record<string, unknown>>(
  proto: MessageShape<typeof paginationPb.QuerySpecSchema>,
): QuerySpec<T> {
  const filters: Array<FilterSpec<T>> | undefined =
    proto.filters.length > 0
      ? proto.filters.map((filter) => ({
          field: filter.field as keyof T & string,
          operator: PROTO_TO_FILTER_OP[filter.operator],
          value: filter.value !== undefined ? toJson(ValueSchema, filter.value) : null,
        }))
      : undefined;

  const sort: Array<SortSpec<T>> | undefined =
    proto.sort.length > 0
      ? proto.sort.map((clause) => ({
          field: clause.field as keyof T & string,
          direction: PROTO_TO_SORT_DIR[clause.direction],
        }))
      : undefined;

  return {
    filters,
    sort,
    limit: proto.limit > 0 ? proto.limit : undefined,
    offset: proto.offset > 0 ? proto.offset : undefined,
    cursor: proto.cursor.length > 0 ? proto.cursor : undefined,
  };
}

/**
 * Round-trips a {@link QuerySpec} through protobuf binary serialization.
 */
export function roundtripQuerySpecProto<T>(query: QuerySpec<T>): QuerySpec<T> {
  return fromProtoQuerySpec<T>(
    roundtripProtoMessage(paginationPb.QuerySpecSchema, toProtoQuerySpec(query)),
  );
}

// ---------------------------------------------------------------------------
// Auth: UserClaims & AuthSession
// ---------------------------------------------------------------------------

/**
 * Encodes {@link UserClaims} into a Protobuf-ES `monomagic.auth.v1.UserClaims`.
 */
export function toProtoUserClaims(
  claims: UserClaims,
): MessageShape<typeof authPb.UserClaimsSchema> {
  return create(authPb.UserClaimsSchema, {
    userId: claims.userId,
    email: claims.email ?? '',
    displayName: claims.displayName ?? '',
    roles: [...claims.roles],
    customClaims: claims.customClaims ? toJsonObject(claims.customClaims) : undefined,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.auth.v1.UserClaims` into {@link UserClaims}.
 */
export function fromProtoUserClaims(
  proto: MessageShape<typeof authPb.UserClaimsSchema>,
): UserClaims {
  return {
    userId: proto.userId,
    email: proto.email.length > 0 ? proto.email : undefined,
    displayName: proto.displayName.length > 0 ? proto.displayName : undefined,
    roles: [...proto.roles],
    customClaims: proto.customClaims ? { ...proto.customClaims } : undefined,
  };
}

/**
 * Round-trips {@link UserClaims} through protobuf binary serialization.
 */
export function roundtripUserClaimsProto(claims: UserClaims): UserClaims {
  return fromProtoUserClaims(
    roundtripProtoMessage(authPb.UserClaimsSchema, toProtoUserClaims(claims)),
  );
}

/**
 * Encodes an {@link AuthSession} into a Protobuf-ES `monomagic.auth.v1.AuthSession`.
 */
export function toProtoAuthSession(
  session: AuthSession,
): MessageShape<typeof authPb.AuthSessionSchema> {
  return create(authPb.AuthSessionSchema, {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken ?? '',
    tokenType: 'Bearer',
    expiresAt: timestampFromMs(session.expiresAtEpochMs),
    user: toProtoUserClaims(session.user),
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.auth.v1.AuthSession` into an {@link AuthSession}.
 */
export function fromProtoAuthSession(
  proto: MessageShape<typeof authPb.AuthSessionSchema>,
): AuthSession {
  return {
    accessToken: proto.accessToken,
    refreshToken: proto.refreshToken.length > 0 ? proto.refreshToken : undefined,
    expiresAtEpochMs: proto.expiresAt ? timestampMs(proto.expiresAt) : 0,
    user: proto.user
      ? fromProtoUserClaims(proto.user)
      : { userId: '', roles: [] },
  };
}

/**
 * Round-trips an {@link AuthSession} through protobuf binary serialization.
 */
export function roundtripAuthSessionProto(session: AuthSession): AuthSession {
  return fromProtoAuthSession(
    roundtripProtoMessage(authPb.AuthSessionSchema, toProtoAuthSession(session)),
  );
}

// ---------------------------------------------------------------------------
// Storage: StorageObjectMeta & SignedUrlResponse
// ---------------------------------------------------------------------------

/**
 * Encodes {@link StorageObjectMeta} into a Protobuf-ES `monomagic.storage.v1.StorageObjectMeta`.
 */
export function toProtoStorageObjectMeta(
  meta: StorageObjectMeta,
): MessageShape<typeof storagePb.StorageObjectMetaSchema> {
  return create(storagePb.StorageObjectMetaSchema, {
    key: meta.key,
    contentType: meta.contentType,
    sizeBytes: BigInt(Math.trunc(meta.sizeBytes)),
    etag: meta.etag ?? '',
    updatedAt: timestampFromMs(meta.updatedAtEpochMs),
    metadata: meta.metadata ? { ...meta.metadata } : {},
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.storage.v1.StorageObjectMeta` into {@link StorageObjectMeta}.
 */
export function fromProtoStorageObjectMeta(
  proto: MessageShape<typeof storagePb.StorageObjectMetaSchema>,
): StorageObjectMeta {
  return {
    key: proto.key,
    sizeBytes: Number(proto.sizeBytes),
    contentType: proto.contentType,
    etag: proto.etag.length > 0 ? proto.etag : undefined,
    updatedAtEpochMs: proto.updatedAt ? timestampMs(proto.updatedAt) : 0,
    metadata: recordFromStringMap(proto.metadata),
  };
}

/**
 * Round-trips {@link StorageObjectMeta} through protobuf binary serialization.
 */
export function roundtripStorageObjectMetaProto(meta: StorageObjectMeta): StorageObjectMeta {
  return fromProtoStorageObjectMeta(
    roundtripProtoMessage(storagePb.StorageObjectMetaSchema, toProtoStorageObjectMeta(meta)),
  );
}

/**
 * Encodes a {@link SignedUrlResponse} into a Protobuf-ES `monomagic.storage.v1.SignedUrlResponse`.
 */
export function toProtoSignedUrlResponse(
  response: SignedUrlResponse,
): MessageShape<typeof storagePb.SignedUrlResponseSchema> {
  return create(storagePb.SignedUrlResponseSchema, {
    url: response.url,
    expiresAt: timestampFromMs(response.expiresAtEpochMs),
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.storage.v1.SignedUrlResponse` into a {@link SignedUrlResponse}.
 */
export function fromProtoSignedUrlResponse(
  proto: MessageShape<typeof storagePb.SignedUrlResponseSchema>,
): SignedUrlResponse {
  return {
    url: proto.url,
    expiresAtEpochMs: proto.expiresAt ? timestampMs(proto.expiresAt) : 0,
  };
}

/**
 * Round-trips a {@link SignedUrlResponse} through protobuf binary serialization.
 */
export function roundtripSignedUrlResponseProto(response: SignedUrlResponse): SignedUrlResponse {
  return fromProtoSignedUrlResponse(
    roundtripProtoMessage(storagePb.SignedUrlResponseSchema, toProtoSignedUrlResponse(response)),
  );
}

// ---------------------------------------------------------------------------
// Realtime: RealtimeEnvelope & PresenceState
// ---------------------------------------------------------------------------

/**
 * Encodes a {@link RealtimeEnvelope} into a Protobuf-ES `monomagic.realtime.v1.RealtimeEnvelope`.
 */
export function toProtoRealtimeEnvelope<TPayload>(
  envelope: RealtimeEnvelope<TPayload>,
): MessageShape<typeof realtimePb.RealtimeEnvelopeSchema> {
  return create(realtimePb.RealtimeEnvelopeSchema, {
    channel: envelope.channel,
    event: envelope.event,
    payload: fromJson(ValueSchema, toJsonValue(envelope.payload)),
    senderId: envelope.senderId ?? '',
    timestamp: timestampFromMs(envelope.sentAtEpochMs),
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.realtime.v1.RealtimeEnvelope` into a {@link RealtimeEnvelope}.
 */
export function fromProtoRealtimeEnvelope<TPayload = unknown>(
  proto: MessageShape<typeof realtimePb.RealtimeEnvelopeSchema>,
): RealtimeEnvelope<TPayload> {
  return {
    channel: proto.channel,
    event: proto.event,
    payload: (proto.payload !== undefined ? toJson(ValueSchema, proto.payload) : null) as TPayload,
    sentAtEpochMs: proto.timestamp ? timestampMs(proto.timestamp) : 0,
    senderId: proto.senderId.length > 0 ? proto.senderId : undefined,
  };
}

/**
 * Round-trips a {@link RealtimeEnvelope} through protobuf binary serialization.
 */
export function roundtripRealtimeEnvelopeProto<TPayload>(
  envelope: RealtimeEnvelope<TPayload>,
): RealtimeEnvelope<TPayload> {
  return fromProtoRealtimeEnvelope<TPayload>(
    roundtripProtoMessage(realtimePb.RealtimeEnvelopeSchema, toProtoRealtimeEnvelope(envelope)),
  );
}

/**
 * Encodes a {@link PresenceState} into a Protobuf-ES `monomagic.realtime.v1.PresenceState`.
 */
export function toProtoPresenceState(
  state: PresenceState,
  channel = '',
): MessageShape<typeof realtimePb.PresenceStateSchema> {
  return create(realtimePb.PresenceStateSchema, {
    userId: state.userId,
    channel,
    status: state.status,
    lastSeenAt: timestampFromMs(state.updatedAtEpochMs),
    metadata: state.metadata ? toJsonObject(state.metadata) : undefined,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.realtime.v1.PresenceState` into a {@link PresenceState}.
 */
export function fromProtoPresenceState(
  proto: MessageShape<typeof realtimePb.PresenceStateSchema>,
): PresenceState {
  return {
    userId: proto.userId,
    status: proto.status,
    updatedAtEpochMs: proto.lastSeenAt ? timestampMs(proto.lastSeenAt) : 0,
    metadata: proto.metadata ? { ...proto.metadata } : undefined,
  };
}

/**
 * Round-trips a {@link PresenceState} through protobuf binary serialization.
 */
export function roundtripPresenceStateProto(state: PresenceState, channel = ''): PresenceState {
  return fromProtoPresenceState(
    roundtripProtoMessage(
      realtimePb.PresenceStateSchema,
      toProtoPresenceState(state, channel),
    ),
  );
}

// ---------------------------------------------------------------------------
// Payments: Money & PaymentIntent
// ---------------------------------------------------------------------------

/**
 * Encodes {@link Money} into a Protobuf-ES `monomagic.payments.v1.Money`.
 */
export function toProtoMoney(money: Money): MessageShape<typeof paymentsPb.MoneySchema> {
  return create(paymentsPb.MoneySchema, {
    amountMinor: BigInt(Math.trunc(money.amountMinor)),
    currency: money.currency,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.payments.v1.Money` into {@link Money}.
 */
export function fromProtoMoney(proto: MessageShape<typeof paymentsPb.MoneySchema>): Money {
  return {
    amountMinor: Number(proto.amountMinor),
    currency: proto.currency,
  };
}

/**
 * Round-trips {@link Money} through protobuf binary serialization.
 */
export function roundtripMoneyProto(money: Money): Money {
  return fromProtoMoney(roundtripProtoMessage(paymentsPb.MoneySchema, toProtoMoney(money)));
}

const PAYMENT_STATUS_TO_PROTO: Readonly<Record<PaymentStatus, paymentsPb.PaymentStatus>> = {
  requires_payment_method: paymentsPb.PaymentStatus.REQUIRES_PAYMENT_METHOD,
  requires_confirmation: paymentsPb.PaymentStatus.REQUIRES_CONFIRMATION,
  processing: paymentsPb.PaymentStatus.PROCESSING,
  succeeded: paymentsPb.PaymentStatus.SUCCEEDED,
  canceled: paymentsPb.PaymentStatus.CANCELED,
  refunded: paymentsPb.PaymentStatus.REFUNDED,
};

const PROTO_TO_PAYMENT_STATUS: Readonly<Record<paymentsPb.PaymentStatus, PaymentStatus>> = {
  [paymentsPb.PaymentStatus.UNSPECIFIED]: 'requires_payment_method',
  [paymentsPb.PaymentStatus.REQUIRES_PAYMENT_METHOD]: 'requires_payment_method',
  [paymentsPb.PaymentStatus.REQUIRES_CONFIRMATION]: 'requires_confirmation',
  [paymentsPb.PaymentStatus.PROCESSING]: 'processing',
  [paymentsPb.PaymentStatus.SUCCEEDED]: 'succeeded',
  [paymentsPb.PaymentStatus.CANCELED]: 'canceled',
  [paymentsPb.PaymentStatus.FAILED]: 'canceled',
  [paymentsPb.PaymentStatus.REFUNDED]: 'refunded',
  [paymentsPb.PaymentStatus.PARTIALLY_REFUNDED]: 'refunded',
};

/**
 * Encodes a {@link PaymentIntent} into a Protobuf-ES `monomagic.payments.v1.PaymentIntent`.
 */
export function toProtoPaymentIntent(
  intent: PaymentIntent,
): MessageShape<typeof paymentsPb.PaymentIntentSchema> {
  return create(paymentsPb.PaymentIntentSchema, {
    id: intent.id,
    amount: toProtoMoney(intent.amount),
    status: PAYMENT_STATUS_TO_PROTO[intent.status],
    clientSecret: intent.clientSecret ?? '',
    metadata: intent.metadata ? { ...intent.metadata } : {},
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.payments.v1.PaymentIntent` into a {@link PaymentIntent}.
 */
export function fromProtoPaymentIntent(
  proto: MessageShape<typeof paymentsPb.PaymentIntentSchema>,
): PaymentIntent {
  return {
    id: proto.id,
    amount: proto.amount ? fromProtoMoney(proto.amount) : { amountMinor: 0, currency: '' },
    status: PROTO_TO_PAYMENT_STATUS[proto.status],
    clientSecret: proto.clientSecret.length > 0 ? proto.clientSecret : undefined,
    metadata: recordFromStringMap(proto.metadata),
  };
}

/**
 * Round-trips a {@link PaymentIntent} through protobuf binary serialization.
 */
export function roundtripPaymentIntentProto(intent: PaymentIntent): PaymentIntent {
  return fromProtoPaymentIntent(
    roundtripProtoMessage(paymentsPb.PaymentIntentSchema, toProtoPaymentIntent(intent)),
  );
}

// ---------------------------------------------------------------------------
// Reflective Learning: TopicRecord, McqQuestion, SubjectiveGradeResult
// ---------------------------------------------------------------------------

const SOURCE_KIND_TO_PROTO: Readonly<Record<ReflectiveSourceKind, reflectivePb.ContentSourceType>> =
  {
    wikipedia: reflectivePb.ContentSourceType.WIKIPEDIA,
    raw_text: reflectivePb.ContentSourceType.MARKDOWN,
    markdown: reflectivePb.ContentSourceType.MARKDOWN,
    pdf: reflectivePb.ContentSourceType.BOOK,
    epub: reflectivePb.ContentSourceType.BOOK,
  };

const PROTO_TO_SOURCE_KIND: Readonly<Record<reflectivePb.ContentSourceType, ReflectiveSourceKind>> =
  {
    [reflectivePb.ContentSourceType.UNSPECIFIED]: 'wikipedia',
    [reflectivePb.ContentSourceType.WIKIPEDIA]: 'wikipedia',
    [reflectivePb.ContentSourceType.MARKDOWN]: 'markdown',
    [reflectivePb.ContentSourceType.BOOK]: 'pdf',
  };

/**
 * Optional supplementary fields when encoding or decoding {@link ReflectiveTopicSummaryDTO}
 * against `monomagic.reflective.v1.TopicRecord`.
 */
export interface TopicRecordCodecOptions {
  readonly keywords?: ReadonlyArray<string>;
  readonly slug?: string;
  readonly paragraphCount?: number;
  readonly keywordCount?: number;
  readonly approvedKeywordCount?: number;
  readonly status?: ReflectiveTopicSummaryDTO['status'];
  readonly updatedAt?: string;
}

/**
 * Encodes a {@link ReflectiveTopicSummaryDTO} into a Protobuf-ES `monomagic.reflective.v1.TopicRecord`.
 */
export function toProtoTopicRecord(
  topic: ReflectiveTopicSummaryDTO,
  options?: { readonly keywords?: ReadonlyArray<string> },
): MessageShape<typeof reflectivePb.TopicRecordSchema> {
  return create(reflectivePb.TopicRecordSchema, {
    id: topic.id,
    title: topic.title,
    sourceType: SOURCE_KIND_TO_PROTO[topic.sourceKind],
    chapterCount: Math.max(0, Math.ceil(topic.paragraphCount / 10)),
    keywords: options?.keywords ? [...options.keywords] : [],
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.reflective.v1.TopicRecord` into a {@link ReflectiveTopicSummaryDTO}.
 */
export function fromProtoTopicRecord(
  proto: MessageShape<typeof reflectivePb.TopicRecordSchema>,
  options?: TopicRecordCodecOptions,
): ReflectiveTopicSummaryDTO {
  const slug =
    options?.slug ??
    proto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  return {
    id: proto.id,
    title: proto.title,
    slug,
    sourceKind: PROTO_TO_SOURCE_KIND[proto.sourceType],
    paragraphCount: options?.paragraphCount ?? proto.chapterCount * 10,
    keywordCount: options?.keywordCount ?? proto.keywords.length,
    approvedKeywordCount: options?.approvedKeywordCount ?? proto.keywords.length,
    status: options?.status ?? 'ready',
    updatedAt: options?.updatedAt ?? new Date(0).toISOString(),
  };
}

/**
 * Round-trips a {@link ReflectiveTopicSummaryDTO} through `TopicRecord` protobuf binary serialization.
 */
export function roundtripTopicRecordProto(
  topic: ReflectiveTopicSummaryDTO,
  options?: TopicRecordCodecOptions,
): ReflectiveTopicSummaryDTO {
  return fromProtoTopicRecord(
    roundtripProtoMessage(
      reflectivePb.TopicRecordSchema,
      toProtoTopicRecord(topic, { keywords: options?.keywords }),
    ),
    {
      slug: options?.slug ?? topic.slug,
      paragraphCount: options?.paragraphCount ?? topic.paragraphCount,
      keywordCount: options?.keywordCount ?? topic.keywordCount,
      approvedKeywordCount: options?.approvedKeywordCount ?? topic.approvedKeywordCount,
      status: options?.status ?? topic.status,
      updatedAt: options?.updatedAt ?? topic.updatedAt,
    },
  );
}

/**
 * Optional supplementary fields when encoding or decoding {@link ReflectiveMcqQuestionDTO}
 * against `monomagic.reflective.v1.McqQuestion`.
 */
export interface McqQuestionCodecOptions {
  readonly keyword?: string;
  readonly correctIndex?: number;
  readonly bloomLevel?: reflectivePb.BloomLevel;
  readonly explanation?: string;
}

/**
 * Encodes a {@link ReflectiveMcqQuestionDTO} into a Protobuf-ES `monomagic.reflective.v1.McqQuestion`.
 */
export function toProtoMcqQuestion(
  question: ReflectiveMcqQuestionDTO,
  options?: McqQuestionCodecOptions,
): MessageShape<typeof reflectivePb.McqQuestionSchema> {
  return create(reflectivePb.McqQuestionSchema, {
    id: question.id,
    chapterIndex: question.paragraphIndex + 1,
    prompt: question.prompt,
    options: question.options.map((option) => option.text),
    correctIndex: options?.correctIndex ?? 0,
    bloomLevel: options?.bloomLevel ?? reflectivePb.BloomLevel.REMEMBER,
    explanation: options?.explanation ?? '',
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.reflective.v1.McqQuestion` into a {@link ReflectiveMcqQuestionDTO}.
 */
export function fromProtoMcqQuestion(
  proto: MessageShape<typeof reflectivePb.McqQuestionSchema>,
  options?: { readonly keyword?: string },
): ReflectiveMcqQuestionDTO {
  return {
    id: proto.id,
    paragraphIndex: Math.max(0, proto.chapterIndex - 1),
    keyword: options?.keyword ?? '',
    prompt: proto.prompt,
    options: proto.options.map((text, index) => ({
      id: `opt-${index + 1}`,
      text,
    })),
  };
}

/**
 * Round-trips a {@link ReflectiveMcqQuestionDTO} through `McqQuestion` protobuf binary serialization.
 */
export function roundtripMcqQuestionProto(
  question: ReflectiveMcqQuestionDTO,
  options?: McqQuestionCodecOptions,
): ReflectiveMcqQuestionDTO {
  return fromProtoMcqQuestion(
    roundtripProtoMessage(
      reflectivePb.McqQuestionSchema,
      toProtoMcqQuestion(question, options),
    ),
    { keyword: options?.keyword ?? question.keyword },
  );
}

function gradeBandFromScore(score: number): ReflectiveGradeBand {
  if (score >= 0.85) return 'correct';
  if (score >= 0.65) return 'likely_ok';
  if (score >= 0.4) return 'likely_wrong';
  return 'wrong';
}

/**
 * Optional supplementary fields when encoding or decoding {@link ReflectiveSubjectiveGradeResultDTO}
 * against `monomagic.reflective.v1.SubjectiveGradeResult`.
 */
export interface SubjectiveGradeResultCodecOptions {
  readonly questionId?: string;
  readonly referenceAnswer?: string;
  readonly usedLlmRubric?: boolean;
}

/**
 * Encodes a {@link ReflectiveSubjectiveGradeResultDTO} into a Protobuf-ES
 * `monomagic.reflective.v1.SubjectiveGradeResult`.
 */
export function toProtoSubjectiveGradeResult(
  result: ReflectiveSubjectiveGradeResultDTO,
  options?: { readonly usedLlmRubric?: boolean },
): MessageShape<typeof reflectivePb.SubjectiveGradeResultSchema> {
  return create(reflectivePb.SubjectiveGradeResultSchema, {
    semanticSimilarity: result.similarityScore,
    finalScore: result.similarityScore,
    usedLlmRubric: options?.usedLlmRubric ?? Boolean(result.feedback),
    feedback: result.feedback ?? '',
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.reflective.v1.SubjectiveGradeResult` into a
 * {@link ReflectiveSubjectiveGradeResultDTO}.
 */
export function fromProtoSubjectiveGradeResult(
  proto: MessageShape<typeof reflectivePb.SubjectiveGradeResultSchema>,
  options?: { readonly questionId?: string; readonly referenceAnswer?: string },
): ReflectiveSubjectiveGradeResultDTO {
  return {
    questionId: options?.questionId ?? '',
    similarityScore: proto.semanticSimilarity,
    band: gradeBandFromScore(proto.finalScore),
    referenceAnswer: options?.referenceAnswer ?? '',
    feedback: proto.feedback.length > 0 ? proto.feedback : undefined,
  };
}

/**
 * Round-trips a {@link ReflectiveSubjectiveGradeResultDTO} through `SubjectiveGradeResult`
 * protobuf binary serialization.
 */
export function roundtripSubjectiveGradeResultProto(
  result: ReflectiveSubjectiveGradeResultDTO,
  options?: SubjectiveGradeResultCodecOptions,
): ReflectiveSubjectiveGradeResultDTO {
  return fromProtoSubjectiveGradeResult(
    roundtripProtoMessage(
      reflectivePb.SubjectiveGradeResultSchema,
      toProtoSubjectiveGradeResult(result, { usedLlmRubric: options?.usedLlmRubric }),
    ),
    {
      questionId: options?.questionId ?? result.questionId,
      referenceAnswer: options?.referenceAnswer ?? result.referenceAnswer,
    },
  );
}

/**
 * Encodes a {@link CacheEntry} into a Protobuf-ES `monomagic.cache.v1.CacheEntry`.
 */
export function toProtoCacheEntry(
  entry: CacheEntry,
): MessageShape<typeof cachePb.CacheEntrySchema> {
  return create(cachePb.CacheEntrySchema, {
    key: entry.key,
    value: entry.value,
    ttlSeconds: BigInt(Math.trunc(entry.ttlSeconds)),
    createdAt: entry.createdAt,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.cache.v1.CacheEntry` into a {@link CacheEntry}.
 */
export function fromProtoCacheEntry(
  proto: MessageShape<typeof cachePb.CacheEntrySchema>,
): CacheEntry {
  return {
    key: proto.key,
    value: proto.value,
    ttlSeconds: Number(proto.ttlSeconds),
    createdAt: proto.createdAt,
  };
}

/**
 * Round-trips a {@link CacheEntry} through `monomagic.cache.v1.CacheEntry` binary serialization.
 */
export function roundtripCacheEntryProto(entry: CacheEntry): CacheEntry {
  return fromProtoCacheEntry(
    roundtripProtoMessage(cachePb.CacheEntrySchema, toProtoCacheEntry(entry)),
  );
}

/**
 * Encodes a {@link LockLease} into a Protobuf-ES `monomagic.cache.v1.LockLease`.
 */
export function toProtoLockLease(lease: LockLease): MessageShape<typeof cachePb.LockLeaseSchema> {
  return create(cachePb.LockLeaseSchema, {
    resourceKey: lease.resourceKey,
    token: lease.token,
    ttlMs: BigInt(Math.trunc(lease.ttlMs)),
    acquiredAt: lease.acquiredAt,
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.cache.v1.LockLease` into a {@link LockLease}.
 */
export function fromProtoLockLease(proto: MessageShape<typeof cachePb.LockLeaseSchema>): LockLease {
  return {
    resourceKey: proto.resourceKey,
    token: proto.token,
    ttlMs: Number(proto.ttlMs),
    acquiredAt: proto.acquiredAt,
  };
}

/**
 * Round-trips a {@link LockLease} through `monomagic.cache.v1.LockLease` binary serialization.
 */
export function roundtripLockLeaseProto(lease: LockLease): LockLease {
  return fromProtoLockLease(
    roundtripProtoMessage(cachePb.LockLeaseSchema, toProtoLockLease(lease)),
  );
}

/**
 * Encodes a {@link CacheStats} into a Protobuf-ES `monomagic.cache.v1.CacheStats`.
 */
export function toProtoCacheStats(
  stats: CacheStats,
): MessageShape<typeof cachePb.CacheStatsSchema> {
  return create(cachePb.CacheStatsSchema, {
    hits: BigInt(Math.trunc(stats.hits)),
    misses: BigInt(Math.trunc(stats.misses)),
    keyCount: BigInt(Math.trunc(stats.keyCount)),
  });
}

/**
 * Decodes a Protobuf-ES `monomagic.cache.v1.CacheStats` into a {@link CacheStats}.
 */
export function fromProtoCacheStats(
  proto: MessageShape<typeof cachePb.CacheStatsSchema>,
): CacheStats {
  return {
    hits: Number(proto.hits),
    misses: Number(proto.misses),
    keyCount: Number(proto.keyCount),
  };
}

/**
 * Round-trips a {@link CacheStats} through `monomagic.cache.v1.CacheStats` binary serialization.
 */
export function roundtripCacheStatsProto(stats: CacheStats): CacheStats {
  return fromProtoCacheStats(
    roundtripProtoMessage(cachePb.CacheStatsSchema, toProtoCacheStats(stats)),
  );
}
