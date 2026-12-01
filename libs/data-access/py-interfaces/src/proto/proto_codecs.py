"""Typed Protobuf <-> Pydantic v2 boundary codecs for ``py-data-access-interfaces``.

Binds idiomatic Python Pydantic v2 DTOs directly to generated ``py-proto-contracts``
``*_pb2`` wire messages so all data-access boundaries enforce ``.proto`` schemas at
compile time (``pyright`` strict) and runtime (binary roundtrip verification).
"""

from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import Any, Literal, cast
from uuid import NAMESPACE_URL, UUID, uuid5

from google.protobuf import struct_pb2, timestamp_pb2
from google.protobuf.message import Message

from ..auth import AuthSession, OAuthProvider, UserClaims
from ..caching import CacheEntry, CacheStats, LockLease
from ..common import (
    DataAccessError,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    QuerySpec,
    SortDirection,
    SortSpec,
)
from ..payments import Money, PaymentIntent, PaymentStatus
from ..realtime import PresenceState, RealtimeEnvelope
from ..reflective import (
    BloomLevel,
    GradeBand,
    MCQQuestionDTO,
    SourceKind,
    SubjectiveGradeResult,
    TopicSummaryDTO,
)
from ..storage import SignedUrlResponse, StorageObjectMeta
from .proto_interface import (
    auth_pb2,
    cache_pb2,
    errors_pb2,
    pagination_pb2,
    payments_pb2,
    realtime_pb2,
    reflective_pb2,
    storage_pb2,
)

# ---------------------------------------------------------------------------
# Generic Well-Known Type & Binary Roundtrip Helpers
# ---------------------------------------------------------------------------


def roundtrip_proto_bytes[TMsg: Message](msg: TMsg) -> TMsg:
    """Serialize ``msg`` to Protobuf wire bytes and parse into a fresh instance.

    Args:
        msg: Any generated Protobuf ``Message`` instance.

    Returns:
        A newly parsed ``Message`` of the same concrete class.
    """
    raw = msg.SerializeToString()
    decoded = type(msg)()
    decoded.ParseFromString(raw)
    return decoded


def _datetime_to_timestamp(dt: datetime) -> timestamp_pb2.Timestamp:
    """Convert a Python ``datetime`` into a UTC ``google.protobuf.Timestamp``."""
    utc_dt = dt.astimezone(UTC) if dt.tzinfo is not None else dt.replace(tzinfo=UTC)
    ts = timestamp_pb2.Timestamp()
    ts.FromDatetime(utc_dt)
    return ts


def _timestamp_to_datetime(ts: timestamp_pb2.Timestamp) -> datetime:
    """Convert a ``google.protobuf.Timestamp`` into a timezone-aware UTC ``datetime``."""
    return ts.ToDatetime(tzinfo=UTC)


def _py_to_value(obj: Any) -> struct_pb2.Value:
    """Convert a JSON-compatible Python value into a ``google.protobuf.Value``."""
    val = struct_pb2.Value()
    if obj is None:
        val.null_value = struct_pb2.NULL_VALUE
    elif isinstance(obj, bool):
        val.bool_value = obj
    elif isinstance(obj, (int, float)):
        val.number_value = float(obj)
    elif isinstance(obj, str):
        val.string_value = obj
    elif isinstance(obj, (list, tuple)):
        items = cast(list[Any] | tuple[Any, ...], obj)
        for item in items:
            val.list_value.values.append(_py_to_value(item))
    elif isinstance(obj, dict):
        mapping = cast(dict[str, Any], obj)
        for key, item in mapping.items():
            val.struct_value.fields[str(key)].CopyFrom(_py_to_value(item))
    else:
        val.string_value = str(obj)
    return val


def _value_to_py(val: struct_pb2.Value) -> Any:
    """Convert a ``google.protobuf.Value`` into a native JSON-compatible Python value."""
    kind = val.WhichOneof("kind")
    if kind == "null_value" or kind is None:
        return None
    if kind == "bool_value":
        return val.bool_value
    if kind == "number_value":
        num = val.number_value
        return int(num) if num.is_integer() else num
    if kind == "string_value":
        return val.string_value
    if kind == "list_value":
        return [_value_to_py(item) for item in val.list_value.values]
    if kind == "struct_value":
        return _struct_to_dict(val.struct_value)
    return None


def _dict_to_struct(data: dict[str, Any]) -> struct_pb2.Struct:
    """Convert a JSON-compatible Python dict into a ``google.protobuf.Struct``."""
    struct = struct_pb2.Struct()
    for key, item in data.items():
        struct.fields[key].CopyFrom(_py_to_value(item))
    return struct


def _struct_to_dict(struct: struct_pb2.Struct) -> dict[str, Any]:
    """Convert a ``google.protobuf.Struct`` into a plain Python dictionary."""
    return {key: _value_to_py(val) for key, val in struct.fields.items()}


# ---------------------------------------------------------------------------
# Common: Errors & Query/Pagination
# ---------------------------------------------------------------------------

_ERROR_CODE_TO_PROTO: dict[ErrorCode, errors_pb2.ErrorCode] = {
    ErrorCode.VALIDATION: errors_pb2.ERROR_CODE_VALIDATION,
    ErrorCode.NOT_FOUND: errors_pb2.ERROR_CODE_NOT_FOUND,
    ErrorCode.UNAUTHORIZED: errors_pb2.ERROR_CODE_UNAUTHORIZED,
    ErrorCode.FORBIDDEN: errors_pb2.ERROR_CODE_FORBIDDEN,
    ErrorCode.CONFLICT: errors_pb2.ERROR_CODE_CONFLICT,
    ErrorCode.RATE_LIMITED: errors_pb2.ERROR_CODE_RATE_LIMITED,
    ErrorCode.TIMEOUT: errors_pb2.ERROR_CODE_TIMEOUT,
    ErrorCode.UNAVAILABLE: errors_pb2.ERROR_CODE_UNAVAILABLE,
    ErrorCode.INTERNAL: errors_pb2.ERROR_CODE_INTERNAL,
}

_ERROR_CODE_FROM_PROTO: dict[int, ErrorCode] = {
    int(proto_val): py_val for py_val, proto_val in _ERROR_CODE_TO_PROTO.items()
}


def error_code_to_proto(code: ErrorCode) -> errors_pb2.ErrorCode:
    """Encode an ``ErrorCode`` enum to ``errors_pb2.ErrorCode``."""
    return _ERROR_CODE_TO_PROTO[code]


def error_code_from_proto(code: int) -> ErrorCode:
    """Decode an ``errors_pb2.ErrorCode`` enum value to ``ErrorCode``."""
    return _ERROR_CODE_FROM_PROTO.get(int(code), ErrorCode.INTERNAL)


def data_access_error_to_proto(error: DataAccessError) -> errors_pb2.DataAccessError:
    """Encode a ``DataAccessError`` DTO into ``errors_pb2.DataAccessError``."""
    return errors_pb2.DataAccessError(
        code=error_code_to_proto(error.code),
        message=error.message,
        details=_dict_to_struct(error.details) if error.details else None,
        retryable=error.retryable,
    )


def data_access_error_from_proto(msg: errors_pb2.DataAccessError) -> DataAccessError:
    """Decode an ``errors_pb2.DataAccessError`` message into ``DataAccessError``."""
    details = _struct_to_dict(msg.details) if msg.HasField("details") else {}
    return DataAccessError(
        code=error_code_from_proto(msg.code),
        message=msg.message or "Unknown data-access error",
        retryable=msg.retryable,
        details=details,
    )


_SORT_DIRECTION_TO_PROTO: dict[SortDirection, pagination_pb2.SortDirection] = {
    SortDirection.ASC: pagination_pb2.SORT_DIRECTION_ASC,
    SortDirection.DESC: pagination_pb2.SORT_DIRECTION_DESC,
}

_SORT_DIRECTION_FROM_PROTO: dict[int, SortDirection] = {
    int(proto_val): py_val for py_val, proto_val in _SORT_DIRECTION_TO_PROTO.items()
}


def sort_direction_to_proto(direction: SortDirection) -> pagination_pb2.SortDirection:
    """Encode ``SortDirection`` to ``pagination_pb2.SortDirection``."""
    return _SORT_DIRECTION_TO_PROTO[direction]


def sort_direction_from_proto(direction: int) -> SortDirection:
    """Decode ``pagination_pb2.SortDirection`` to ``SortDirection``."""
    return _SORT_DIRECTION_FROM_PROTO.get(int(direction), SortDirection.ASC)


def sort_spec_to_proto(spec: SortSpec) -> pagination_pb2.SortSpec:
    """Encode ``SortSpec`` to ``pagination_pb2.SortSpec``."""
    return pagination_pb2.SortSpec(
        field=spec.field,
        direction=sort_direction_to_proto(spec.direction),
    )


def sort_spec_from_proto(msg: pagination_pb2.SortSpec) -> SortSpec:
    """Decode ``pagination_pb2.SortSpec`` to ``SortSpec``."""
    return SortSpec(
        field=msg.field,
        direction=sort_direction_from_proto(msg.direction),
    )


_FILTER_OPERATOR_TO_PROTO: dict[FilterOperator, pagination_pb2.FilterOperator] = {
    FilterOperator.EQ: pagination_pb2.FILTER_OPERATOR_EQ,
    FilterOperator.NEQ: pagination_pb2.FILTER_OPERATOR_NEQ,
    FilterOperator.IN: pagination_pb2.FILTER_OPERATOR_IN,
    FilterOperator.GT: pagination_pb2.FILTER_OPERATOR_GT,
    FilterOperator.GTE: pagination_pb2.FILTER_OPERATOR_GTE,
    FilterOperator.LT: pagination_pb2.FILTER_OPERATOR_LT,
    FilterOperator.LTE: pagination_pb2.FILTER_OPERATOR_LTE,
    FilterOperator.CONTAINS: pagination_pb2.FILTER_OPERATOR_CONTAINS,
}

_FILTER_OPERATOR_FROM_PROTO: dict[int, FilterOperator] = {
    int(proto_val): py_val for py_val, proto_val in _FILTER_OPERATOR_TO_PROTO.items()
}


def filter_operator_to_proto(operator: FilterOperator) -> pagination_pb2.FilterOperator:
    """Encode ``FilterOperator`` to ``pagination_pb2.FilterOperator``."""
    return _FILTER_OPERATOR_TO_PROTO[operator]


def filter_operator_from_proto(operator: int) -> FilterOperator:
    """Decode ``pagination_pb2.FilterOperator`` to ``FilterOperator``."""
    return _FILTER_OPERATOR_FROM_PROTO.get(int(operator), FilterOperator.EQ)


def filter_spec_to_proto(spec: FilterSpec) -> pagination_pb2.FilterSpec:
    """Encode ``FilterSpec`` to ``pagination_pb2.FilterSpec``."""
    return pagination_pb2.FilterSpec(
        field=spec.field,
        operator=filter_operator_to_proto(spec.operator),
        value=_py_to_value(spec.value),
    )


def filter_spec_from_proto(msg: pagination_pb2.FilterSpec) -> FilterSpec:
    """Decode ``pagination_pb2.FilterSpec`` to ``FilterSpec``."""
    return FilterSpec(
        field=msg.field,
        operator=filter_operator_from_proto(msg.operator),
        value=_value_to_py(msg.value) if msg.HasField("value") else None,
    )


def query_spec_to_proto(spec: QuerySpec) -> pagination_pb2.QuerySpec:
    """Encode ``QuerySpec`` to ``pagination_pb2.QuerySpec``."""
    return pagination_pb2.QuerySpec(
        filters=[filter_spec_to_proto(f) for f in spec.filters],
        sort=[sort_spec_to_proto(s) for s in spec.sorts],
        limit=spec.limit,
        offset=spec.offset,
        cursor=spec.cursor or "",
    )


def query_spec_from_proto(msg: pagination_pb2.QuerySpec) -> QuerySpec:
    """Decode ``pagination_pb2.QuerySpec`` to ``QuerySpec``."""
    return QuerySpec(
        filters=[filter_spec_from_proto(f) for f in msg.filters],
        sorts=[sort_spec_from_proto(s) for s in msg.sort],
        limit=msg.limit if msg.limit > 0 else 50,
        offset=msg.offset,
        cursor=msg.cursor or None,
    )


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

_OAUTH_PROVIDER_TO_PROTO: dict[OAuthProvider, auth_pb2.OAuthProvider] = {
    OAuthProvider.GOOGLE: auth_pb2.O_AUTH_PROVIDER_GOOGLE,
    OAuthProvider.GITHUB: auth_pb2.O_AUTH_PROVIDER_GITHUB,
    OAuthProvider.APPLE: auth_pb2.O_AUTH_PROVIDER_APPLE,
    OAuthProvider.MICROSOFT: auth_pb2.O_AUTH_PROVIDER_MICROSOFT,
    OAuthProvider.OIDC: auth_pb2.O_AUTH_PROVIDER_OIDC,
}

_OAUTH_PROVIDER_FROM_PROTO: dict[int, OAuthProvider] = {
    int(proto_val): py_val for py_val, proto_val in _OAUTH_PROVIDER_TO_PROTO.items()
}


def oauth_provider_to_proto(provider: OAuthProvider) -> auth_pb2.OAuthProvider:
    """Encode ``OAuthProvider`` to ``auth_pb2.OAuthProvider``."""
    return _OAUTH_PROVIDER_TO_PROTO.get(provider, auth_pb2.O_AUTH_PROVIDER_OIDC)


def oauth_provider_from_proto(provider: int) -> OAuthProvider:
    """Decode ``auth_pb2.OAuthProvider`` to ``OAuthProvider``."""
    return _OAUTH_PROVIDER_FROM_PROTO.get(int(provider), OAuthProvider.OIDC)


def user_claims_to_proto(claims: UserClaims) -> auth_pb2.UserClaims:
    """Encode ``UserClaims`` to ``auth_pb2.UserClaims``."""
    return auth_pb2.UserClaims(
        user_id=claims.user_id,
        email=claims.email or "",
        email_verified=claims.email_verified,
        display_name=claims.display_name or "",
        avatar_url=claims.avatar_url or "",
        roles=list(claims.roles),
        tenant_id=claims.tenant_id or "",
        custom_claims=_dict_to_struct(claims.custom_claims) if claims.custom_claims else None,
    )


def user_claims_from_proto(msg: auth_pb2.UserClaims) -> UserClaims:
    """Decode ``auth_pb2.UserClaims`` to ``UserClaims``."""
    custom_claims = _struct_to_dict(msg.custom_claims) if msg.HasField("custom_claims") else {}
    return UserClaims(
        user_id=msg.user_id,
        email=msg.email or None,
        email_verified=msg.email_verified,
        display_name=msg.display_name or None,
        avatar_url=msg.avatar_url or None,
        roles=list(msg.roles),
        tenant_id=msg.tenant_id or None,
        custom_claims=custom_claims,
    )


def auth_session_to_proto(session: AuthSession) -> auth_pb2.AuthSession:
    """Encode ``AuthSession`` to ``auth_pb2.AuthSession``."""
    return auth_pb2.AuthSession(
        access_token=session.access_token,
        refresh_token=session.refresh_token or "",
        token_type=session.token_type,
        expires_at=_datetime_to_timestamp(session.expires_at),
        user=user_claims_to_proto(session.user),
    )


def auth_session_from_proto(msg: auth_pb2.AuthSession) -> AuthSession:
    """Decode ``auth_pb2.AuthSession`` to ``AuthSession``."""
    return AuthSession(
        access_token=msg.access_token,
        refresh_token=msg.refresh_token or None,
        token_type=msg.token_type or "Bearer",
        expires_at=_timestamp_to_datetime(msg.expires_at),
        user=user_claims_from_proto(msg.user),
    )


# ---------------------------------------------------------------------------
# Storage
# ---------------------------------------------------------------------------


def storage_object_meta_to_proto(meta: StorageObjectMeta) -> storage_pb2.StorageObjectMeta:
    """Encode ``StorageObjectMeta`` to ``storage_pb2.StorageObjectMeta``."""
    return storage_pb2.StorageObjectMeta(
        key=meta.key,
        bucket=meta.bucket or "",
        content_type=meta.content_type,
        size_bytes=meta.size_bytes,
        etag=meta.etag or "",
        created_at=_datetime_to_timestamp(meta.created_at) if meta.created_at is not None else None,
        updated_at=_datetime_to_timestamp(meta.updated_at) if meta.updated_at is not None else None,
        metadata=dict(meta.metadata),
    )


def storage_object_meta_from_proto(msg: storage_pb2.StorageObjectMeta) -> StorageObjectMeta:
    """Decode ``storage_pb2.StorageObjectMeta`` to ``StorageObjectMeta``."""
    return StorageObjectMeta(
        key=msg.key,
        bucket=msg.bucket or None,
        content_type=msg.content_type or "application/octet-stream",
        size_bytes=msg.size_bytes,
        etag=msg.etag or None,
        created_at=_timestamp_to_datetime(msg.created_at) if msg.HasField("created_at") else None,
        updated_at=_timestamp_to_datetime(msg.updated_at) if msg.HasField("updated_at") else None,
        metadata=dict(msg.metadata),
    )


def signed_url_response_to_proto(resp: SignedUrlResponse) -> storage_pb2.SignedUrlResponse:
    """Encode ``SignedUrlResponse`` to ``storage_pb2.SignedUrlResponse``."""
    return storage_pb2.SignedUrlResponse(
        url=resp.url,
        expires_at=_datetime_to_timestamp(resp.expires_at),
        method=resp.method,
        headers=dict(resp.headers),
    )


def signed_url_response_from_proto(msg: storage_pb2.SignedUrlResponse) -> SignedUrlResponse:
    """Decode ``storage_pb2.SignedUrlResponse`` to ``SignedUrlResponse``."""
    method: Literal["GET", "PUT", "DELETE"]
    if msg.method == "PUT":
        method = "PUT"
    elif msg.method == "DELETE":
        method = "DELETE"
    else:
        method = "GET"
    return SignedUrlResponse(
        url=msg.url,
        expires_at=_timestamp_to_datetime(msg.expires_at),
        method=method,
        headers=dict(msg.headers),
    )


# ---------------------------------------------------------------------------
# Realtime
# ---------------------------------------------------------------------------


def realtime_envelope_to_proto(envelope: RealtimeEnvelope) -> realtime_pb2.RealtimeEnvelope:
    """Encode ``RealtimeEnvelope`` to ``realtime_pb2.RealtimeEnvelope``."""
    return realtime_pb2.RealtimeEnvelope(
        id=envelope.message_id or "",
        channel=envelope.channel,
        event=envelope.event,
        payload=_py_to_value(envelope.payload),
        sender_id=envelope.sender_id or "",
        timestamp=_datetime_to_timestamp(envelope.timestamp),
        metadata=dict(envelope.metadata),
    )


def realtime_envelope_from_proto(msg: realtime_pb2.RealtimeEnvelope) -> RealtimeEnvelope:
    """Decode ``realtime_pb2.RealtimeEnvelope`` to ``RealtimeEnvelope``."""
    raw_payload: Any = _value_to_py(msg.payload) if msg.HasField("payload") else {}
    if isinstance(raw_payload, dict):
        payload: dict[str, Any] = cast(dict[str, Any], raw_payload)
    else:
        payload = {"value": raw_payload}
    return RealtimeEnvelope(
        message_id=msg.id or None,
        channel=msg.channel,
        event=msg.event,
        payload=payload,
        sender_id=msg.sender_id or None,
        timestamp=_timestamp_to_datetime(msg.timestamp),
        metadata=dict(msg.metadata),
    )


def presence_state_to_proto(state: PresenceState) -> realtime_pb2.PresenceState:
    """Encode ``PresenceState`` to ``realtime_pb2.PresenceState``."""
    return realtime_pb2.PresenceState(
        user_id=state.user_id,
        channel=state.channel,
        status=state.status,
        last_seen_at=_datetime_to_timestamp(state.last_seen_at),
        metadata=_dict_to_struct(state.metadata) if state.metadata else None,
    )


def presence_state_from_proto(msg: realtime_pb2.PresenceState) -> PresenceState:
    """Decode ``realtime_pb2.PresenceState`` to ``PresenceState``."""
    metadata = _struct_to_dict(msg.metadata) if msg.HasField("metadata") else {}
    return PresenceState(
        user_id=msg.user_id,
        channel=msg.channel,
        status=msg.status or "online",
        last_seen_at=_timestamp_to_datetime(msg.last_seen_at),
        metadata=metadata,
    )


# ---------------------------------------------------------------------------
# Payments
# ---------------------------------------------------------------------------


def money_to_proto(money: Money) -> payments_pb2.Money:
    """Encode ``Money`` to ``payments_pb2.Money``."""
    return payments_pb2.Money(
        amount_minor=money.amount_minor,
        currency=money.currency,
    )


def money_from_proto(msg: payments_pb2.Money) -> Money:
    """Decode ``payments_pb2.Money`` to ``Money``."""
    return Money(
        amount_minor=msg.amount_minor,
        currency=msg.currency,
    )


_PAYMENT_STATUS_TO_PROTO: dict[PaymentStatus, payments_pb2.PaymentStatus] = {
    PaymentStatus.REQUIRES_PAYMENT_METHOD: payments_pb2.PAYMENT_STATUS_REQUIRES_PAYMENT_METHOD,
    PaymentStatus.REQUIRES_CONFIRMATION: payments_pb2.PAYMENT_STATUS_REQUIRES_CONFIRMATION,
    PaymentStatus.PROCESSING: payments_pb2.PAYMENT_STATUS_PROCESSING,
    PaymentStatus.SUCCEEDED: payments_pb2.PAYMENT_STATUS_SUCCEEDED,
    PaymentStatus.CANCELED: payments_pb2.PAYMENT_STATUS_CANCELED,
    PaymentStatus.FAILED: payments_pb2.PAYMENT_STATUS_FAILED,
    PaymentStatus.REFUNDED: payments_pb2.PAYMENT_STATUS_REFUNDED,
    PaymentStatus.PARTIALLY_REFUNDED: payments_pb2.PAYMENT_STATUS_PARTIALLY_REFUNDED,
}

_PAYMENT_STATUS_FROM_PROTO: dict[int, PaymentStatus] = {
    int(proto_val): py_val for py_val, proto_val in _PAYMENT_STATUS_TO_PROTO.items()
}


def payment_status_to_proto(status: PaymentStatus) -> payments_pb2.PaymentStatus:
    """Encode ``PaymentStatus`` to ``payments_pb2.PaymentStatus``."""
    return _PAYMENT_STATUS_TO_PROTO[status]


def payment_status_from_proto(status: int) -> PaymentStatus:
    """Decode ``payments_pb2.PaymentStatus`` to ``PaymentStatus``."""
    return _PAYMENT_STATUS_FROM_PROTO.get(int(status), PaymentStatus.REQUIRES_PAYMENT_METHOD)


def payment_intent_to_proto(intent: PaymentIntent) -> payments_pb2.PaymentIntent:
    """Encode ``PaymentIntent`` to ``payments_pb2.PaymentIntent``."""
    return payments_pb2.PaymentIntent(
        id=intent.id,
        amount=money_to_proto(intent.amount),
        status=payment_status_to_proto(intent.status),
        client_secret=intent.client_secret or "",
        customer_id=intent.customer_id or "",
        description=intent.description or "",
        metadata=dict(intent.metadata),
        created_at=_datetime_to_timestamp(intent.created_at),
        updated_at=(
            _datetime_to_timestamp(intent.updated_at) if intent.updated_at is not None else None
        ),
    )


def payment_intent_from_proto(msg: payments_pb2.PaymentIntent) -> PaymentIntent:
    """Decode ``payments_pb2.PaymentIntent`` to ``PaymentIntent``."""
    return PaymentIntent(
        id=msg.id,
        amount=money_from_proto(msg.amount),
        status=payment_status_from_proto(msg.status),
        client_secret=msg.client_secret or None,
        customer_id=msg.customer_id or None,
        description=msg.description or None,
        metadata=dict(msg.metadata),
        created_at=_timestamp_to_datetime(msg.created_at),
        updated_at=_timestamp_to_datetime(msg.updated_at) if msg.HasField("updated_at") else None,
    )


# ---------------------------------------------------------------------------
# Reflective Learning
# ---------------------------------------------------------------------------

_SLUG_RE = re.compile(r"[^a-z0-9]+")

_SOURCE_KIND_TO_PROTO: dict[SourceKind, reflective_pb2.ContentSourceType] = {
    SourceKind.WIKIPEDIA: reflective_pb2.CONTENT_SOURCE_TYPE_WIKIPEDIA,
    SourceKind.MARKDOWN: reflective_pb2.CONTENT_SOURCE_TYPE_MARKDOWN,
    SourceKind.RAW_TEXT: reflective_pb2.CONTENT_SOURCE_TYPE_MARKDOWN,
    SourceKind.PDF: reflective_pb2.CONTENT_SOURCE_TYPE_BOOK,
    SourceKind.EPUB: reflective_pb2.CONTENT_SOURCE_TYPE_BOOK,
}

_SOURCE_KIND_FROM_PROTO: dict[int, SourceKind] = {
    int(reflective_pb2.CONTENT_SOURCE_TYPE_WIKIPEDIA): SourceKind.WIKIPEDIA,
    int(reflective_pb2.CONTENT_SOURCE_TYPE_MARKDOWN): SourceKind.MARKDOWN,
    int(reflective_pb2.CONTENT_SOURCE_TYPE_BOOK): SourceKind.PDF,
}

_BLOOM_LEVEL_TO_PROTO: dict[BloomLevel, reflective_pb2.BloomLevel] = {
    BloomLevel.RECALL: reflective_pb2.BLOOM_LEVEL_REMEMBER,
    BloomLevel.UNDERSTAND: reflective_pb2.BLOOM_LEVEL_UNDERSTAND,
    BloomLevel.APPLY: reflective_pb2.BLOOM_LEVEL_APPLY,
    BloomLevel.ANALYZE: reflective_pb2.BLOOM_LEVEL_ANALYZE,
}

_BLOOM_LEVEL_FROM_PROTO: dict[int, BloomLevel] = {
    int(proto_val): py_val for py_val, proto_val in _BLOOM_LEVEL_TO_PROTO.items()
}


def source_kind_to_proto(kind: SourceKind) -> reflective_pb2.ContentSourceType:
    """Encode ``SourceKind`` to ``reflective_pb2.ContentSourceType``."""
    return _SOURCE_KIND_TO_PROTO[kind]


def source_kind_from_proto(source_type: int) -> SourceKind:
    """Decode ``reflective_pb2.ContentSourceType`` to ``SourceKind``."""
    return _SOURCE_KIND_FROM_PROTO.get(int(source_type), SourceKind.WIKIPEDIA)


def bloom_level_to_proto(level: BloomLevel) -> reflective_pb2.BloomLevel:
    """Encode ``BloomLevel`` to ``reflective_pb2.BloomLevel``."""
    return _BLOOM_LEVEL_TO_PROTO[level]


def bloom_level_from_proto(level: int) -> BloomLevel:
    """Decode ``reflective_pb2.BloomLevel`` to ``BloomLevel``."""
    return _BLOOM_LEVEL_FROM_PROTO.get(int(level), BloomLevel.UNDERSTAND)


def topic_summary_to_proto(topic: TopicSummaryDTO) -> reflective_pb2.TopicRecord:
    """Encode ``TopicSummaryDTO`` to ``reflective_pb2.TopicRecord``."""
    return reflective_pb2.TopicRecord(
        id=topic.id,
        title=topic.title,
        source_type=source_kind_to_proto(topic.source_kind),
        chapter_count=topic.paragraph_count,
        keywords=list(topic.keywords),
    )


def topic_summary_from_proto(
    msg: reflective_pb2.TopicRecord,
    *,
    slug: str | None = None,
) -> TopicSummaryDTO:
    """Decode ``reflective_pb2.TopicRecord`` into ``TopicSummaryDTO``."""
    derived_slug = slug or _SLUG_RE.sub("-", msg.title.lower()).strip("-") or msg.id
    keywords = list(msg.keywords)
    return TopicSummaryDTO(
        id=msg.id,
        title=msg.title,
        slug=derived_slug,
        source_kind=source_kind_from_proto(msg.source_type),
        paragraph_count=max(0, msg.chapter_count),
        keyword_count=len(keywords),
        approved_keyword_count=len(keywords),
        keywords=keywords,
    )


def mcq_question_to_proto(question: MCQQuestionDTO) -> reflective_pb2.McqQuestion:
    """Encode ``MCQQuestionDTO`` to ``reflective_pb2.McqQuestion``."""
    options = [question.correct_answer, *question.distractors]
    return reflective_pb2.McqQuestion(
        id=str(question.id),
        chapter_index=question.paragraph_index + 1,
        prompt=question.prompt,
        options=options,
        correct_index=0,
        bloom_level=bloom_level_to_proto(question.bloom_level),
        explanation=question.explanation,
    )


def mcq_question_from_proto(
    msg: reflective_pb2.McqQuestion,
    *,
    keyword: str | None = None,
) -> MCQQuestionDTO:
    """Decode ``reflective_pb2.McqQuestion`` into ``MCQQuestionDTO``."""
    try:
        parsed_id = UUID(msg.id)
    except ValueError:
        parsed_id = uuid5(NAMESPACE_URL, msg.id or "mcq")

    options = list(msg.options)
    if not options:
        correct_answer = "N/A"
        distractors = ["Option B", "Option C", "Option D"]
    else:
        idx = msg.correct_index if 0 <= msg.correct_index < len(options) else 0
        correct_answer = options[idx]
        distractors = [opt for i, opt in enumerate(options) if i != idx][:3]
        while len(distractors) < 3:
            distractors.append(f"Distractor {len(distractors) + 1}")

    return MCQQuestionDTO(
        id=parsed_id,
        paragraph_index=max(0, msg.chapter_index - 1),
        keyword=keyword or correct_answer,
        prompt=msg.prompt,
        correct_answer=correct_answer,
        distractors=distractors,
        bloom_level=bloom_level_from_proto(msg.bloom_level),
        explanation=msg.explanation,
    )


def _classify_grade_band(score: float) -> GradeBand:
    if score >= 0.75:
        return GradeBand.CORRECT
    if score >= 0.40:
        return GradeBand.LIKELY_CORRECT
    if score >= 0.20:
        return GradeBand.LIKELY_WRONG
    return GradeBand.WRONG


def subjective_grade_result_to_proto(
    result: SubjectiveGradeResult,
) -> reflective_pb2.SubjectiveGradeResult:
    """Encode ``SubjectiveGradeResult`` to ``reflective_pb2.SubjectiveGradeResult``."""
    final_score = result.final_score if result.final_score is not None else result.similarity_score
    return reflective_pb2.SubjectiveGradeResult(
        semantic_similarity=result.similarity_score,
        final_score=final_score,
        used_llm_rubric=result.used_llm_rubric,
        feedback=result.feedback or "",
    )


def subjective_grade_result_from_proto(
    msg: reflective_pb2.SubjectiveGradeResult,
    *,
    question_id: UUID | None = None,
    reference_answer: str = "",
) -> SubjectiveGradeResult:
    """Decode ``reflective_pb2.SubjectiveGradeResult`` into ``SubjectiveGradeResult``."""
    sim = max(0.0, min(1.0, float(msg.semantic_similarity)))
    final = max(0.0, min(1.0, float(msg.final_score)))
    return SubjectiveGradeResult(
        question_id=question_id or uuid5(NAMESPACE_URL, "subjective-grade-result"),
        similarity_score=sim,
        band=_classify_grade_band(final if final > 0.0 else sim),
        feedback=msg.feedback or None,
        reference_answer=reference_answer,
        final_score=final,
        used_llm_rubric=msg.used_llm_rubric,
    )


def cache_entry_to_proto(entry: CacheEntry) -> cache_pb2.CacheEntry:
    """Encode a ``CacheEntry`` DTO into ``monomagic.cache.v1.CacheEntry``."""
    return cache_pb2.CacheEntry(
        key=entry.key,
        value=entry.value,
        ttl_seconds=entry.ttl_seconds,
        created_at=entry.created_at.isoformat(),
    )


def cache_entry_from_proto(msg: cache_pb2.CacheEntry) -> CacheEntry:
    """Decode ``monomagic.cache.v1.CacheEntry`` into a ``CacheEntry`` DTO."""
    created_at = (
        datetime.fromisoformat(msg.created_at) if msg.created_at else datetime.now(UTC)
    )
    return CacheEntry(
        key=msg.key,
        value=msg.value,
        ttl_seconds=msg.ttl_seconds,
        created_at=created_at,
    )


def lock_lease_to_proto(lease: LockLease) -> cache_pb2.LockLease:
    """Encode a ``LockLease`` DTO into ``monomagic.cache.v1.LockLease``."""
    return cache_pb2.LockLease(
        resource_key=lease.resource_key,
        token=lease.token,
        ttl_ms=lease.ttl_ms,
        acquired_at=lease.acquired_at.isoformat(),
    )


def lock_lease_from_proto(msg: cache_pb2.LockLease) -> LockLease:
    """Decode ``monomagic.cache.v1.LockLease`` into a ``LockLease`` DTO."""
    acquired_at = (
        datetime.fromisoformat(msg.acquired_at) if msg.acquired_at else datetime.now(UTC)
    )
    return LockLease(
        resource_key=msg.resource_key,
        token=msg.token,
        ttl_ms=msg.ttl_ms,
        acquired_at=acquired_at,
    )


def cache_stats_to_proto(stats: CacheStats) -> cache_pb2.CacheStats:
    """Encode a ``CacheStats`` DTO into ``monomagic.cache.v1.CacheStats``."""
    return cache_pb2.CacheStats(
        hits=stats.hits,
        misses=stats.misses,
        key_count=stats.key_count,
    )


def cache_stats_from_proto(msg: cache_pb2.CacheStats) -> CacheStats:
    """Decode ``monomagic.cache.v1.CacheStats`` into a ``CacheStats`` DTO."""
    return CacheStats(
        hits=msg.hits,
        misses=msg.misses,
        key_count=msg.key_count,
    )


__all__ = [
    "auth_session_from_proto",
    "auth_session_to_proto",
    "bloom_level_from_proto",
    "bloom_level_to_proto",
    "cache_entry_from_proto",
    "cache_entry_to_proto",
    "cache_stats_from_proto",
    "cache_stats_to_proto",
    "data_access_error_from_proto",
    "data_access_error_to_proto",
    "error_code_from_proto",
    "error_code_to_proto",
    "filter_operator_from_proto",
    "filter_operator_to_proto",
    "filter_spec_from_proto",
    "filter_spec_to_proto",
    "lock_lease_from_proto",
    "lock_lease_to_proto",
    "mcq_question_from_proto",
    "mcq_question_to_proto",
    "money_from_proto",
    "money_to_proto",
    "oauth_provider_from_proto",
    "oauth_provider_to_proto",
    "payment_intent_from_proto",
    "payment_intent_to_proto",
    "payment_status_from_proto",
    "payment_status_to_proto",
    "presence_state_from_proto",
    "presence_state_to_proto",
    "query_spec_from_proto",
    "query_spec_to_proto",
    "realtime_envelope_from_proto",
    "realtime_envelope_to_proto",
    "roundtrip_proto_bytes",
    "signed_url_response_from_proto",
    "signed_url_response_to_proto",
    "sort_direction_from_proto",
    "sort_direction_to_proto",
    "sort_spec_from_proto",
    "sort_spec_to_proto",
    "source_kind_from_proto",
    "source_kind_to_proto",
    "storage_object_meta_from_proto",
    "storage_object_meta_to_proto",
    "subjective_grade_result_from_proto",
    "subjective_grade_result_to_proto",
    "topic_summary_from_proto",
    "topic_summary_to_proto",
    "user_claims_from_proto",
    "user_claims_to_proto",
]
