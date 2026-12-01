"""Unit tests verifying Protobuf wire contracts, boundary codecs, and reflective DTOs."""

from __future__ import annotations

from datetime import UTC, datetime
from uuid import uuid4

from py_data_access_interfaces import (
    AuthSession,
    BloomLevel,
    ChapterQuestionBundle,
    ContentSourceRequest,
    DataAccessError,
    DistractorChoice,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    GradeBand,
    IngestionStatus,
    KeywordDTO,
    MCQQuestionDTO,
    Money,
    OAuthProvider,
    ParagraphDTO,
    PaymentIntent,
    PaymentStatus,
    PresenceState,
    QuerySpec,
    RealtimeEnvelope,
    SignedUrlResponse,
    SmartMCQItem,
    SmartSubjectiveItem,
    SortDirection,
    SortSpec,
    SourceKind,
    StorageObjectMeta,
    SubjectiveGradeResult,
    SubjectiveQuestionDTO,
    TopicSummaryDTO,
    UserClaims,
    auth_session_from_proto,
    auth_session_to_proto,
    bloom_level_from_proto,
    bloom_level_to_proto,
    data_access_error_from_proto,
    data_access_error_to_proto,
    error_code_from_proto,
    error_code_to_proto,
    filter_operator_from_proto,
    filter_operator_to_proto,
    mcq_question_from_proto,
    mcq_question_to_proto,
    money_from_proto,
    money_to_proto,
    oauth_provider_from_proto,
    oauth_provider_to_proto,
    payment_intent_from_proto,
    payment_intent_to_proto,
    payment_status_from_proto,
    payment_status_to_proto,
    presence_state_from_proto,
    presence_state_to_proto,
    query_spec_from_proto,
    query_spec_to_proto,
    realtime_envelope_from_proto,
    realtime_envelope_to_proto,
    roundtrip_proto_bytes,
    signed_url_response_from_proto,
    signed_url_response_to_proto,
    sort_direction_from_proto,
    sort_direction_to_proto,
    source_kind_from_proto,
    source_kind_to_proto,
    storage_object_meta_from_proto,
    storage_object_meta_to_proto,
    subjective_grade_result_from_proto,
    subjective_grade_result_to_proto,
    topic_summary_from_proto,
    topic_summary_to_proto,
    user_claims_from_proto,
    user_claims_to_proto,
)
from py_data_access_interfaces.proto import (
    ai_pb2,
    auth_pb2,
    cache_pb2,
    errors_pb2,
    pagination_pb2,
    payments_pb2,
    realtime_pb2,
    reflective_pb2,
    storage_pb2,
)


def test_cache_entry_round_trip() -> None:
    """CacheEntry serializes and deserializes cleanly over Protobuf wire bytes."""
    entry = cache_pb2.CacheEntry(
        key="session:99",
        value='{"active":true}',
        ttl_seconds=600,
        created_at="2026-11-25T00:00:00Z",
    )
    decoded = roundtrip_proto_bytes(entry)

    assert decoded.key == "session:99"
    assert decoded.ttl_seconds == 600
    assert decoded.value == '{"active":true}'


def test_ai_and_reflective_raw_round_trip() -> None:
    """LLMCompletionRequest and TopicRecord round-trip cleanly via generated stubs."""
    req = ai_pb2.LLMCompletionRequest(
        model="gemini-2.5-flash",
        temperature=0.1,
        max_tokens=256,
        messages=[
            ai_pb2.ChatMessage(
                role=ai_pb2.CHAT_ROLE_USER,
                content="Explain Dependency Inversion.",
            )
        ],
    )
    decoded_req = roundtrip_proto_bytes(req)
    assert decoded_req.model == "gemini-2.5-flash"
    assert decoded_req.messages[0].role == ai_pb2.CHAT_ROLE_USER

    topic = reflective_pb2.TopicRecord(
        id="topic-42",
        title="Reinforcement Learning",
        source_type=reflective_pb2.CONTENT_SOURCE_TYPE_WIKIPEDIA,
        chapter_count=3,
        keywords=["bellman", "policy"],
    )
    decoded_topic = roundtrip_proto_bytes(topic)
    assert decoded_topic.source_type == reflective_pb2.CONTENT_SOURCE_TYPE_WIKIPEDIA
    assert list(decoded_topic.keywords) == ["bellman", "policy"]


def test_common_error_and_query_codecs_round_trip() -> None:
    """DataAccessError and QuerySpec preserve all fields across binary proto roundtrips."""
    for code in ErrorCode:
        assert error_code_from_proto(error_code_to_proto(code)) == code
    assert error_code_from_proto(errors_pb2.ERROR_CODE_UNSPECIFIED) == ErrorCode.INTERNAL

    err_dto = DataAccessError(
        code=ErrorCode.RATE_LIMITED,
        message="Quota exceeded",
        retryable=True,
        details={
            "limit": 100,
            "ratio": 0.95,
            "active": True,
            "note": None,
            "tags": ["api", "burst"],
            "nested": {"region": "us-east"},
        },
    )
    decoded_err = data_access_error_from_proto(
        roundtrip_proto_bytes(data_access_error_to_proto(err_dto))
    )
    assert decoded_err.code == ErrorCode.RATE_LIMITED
    assert decoded_err.message == "Quota exceeded"
    assert decoded_err.retryable is True
    assert decoded_err.details == err_dto.details

    for direction in SortDirection:
        assert sort_direction_from_proto(sort_direction_to_proto(direction)) == direction
    assert sort_direction_from_proto(pagination_pb2.SORT_DIRECTION_UNSPECIFIED) == SortDirection.ASC

    for op in FilterOperator:
        assert filter_operator_from_proto(filter_operator_to_proto(op)) == op
    assert (
        filter_operator_from_proto(pagination_pb2.FILTER_OPERATOR_UNSPECIFIED) == FilterOperator.EQ
    )

    query = QuerySpec(
        filters=[
            FilterSpec(field="status", operator=FilterOperator.EQ, value="ready"),
            FilterSpec(field="tags", operator=FilterOperator.IN, value=["nlp", "ai"]),
            FilterSpec(field="score", operator=FilterOperator.GTE, value=0.75),
        ],
        sorts=[SortSpec(field="created_at", direction=SortDirection.DESC)],
        limit=25,
        offset=50,
        cursor="opaque-cursor-1",
    )
    decoded_query = query_spec_from_proto(roundtrip_proto_bytes(query_spec_to_proto(query)))
    assert decoded_query == query


def test_auth_codecs_round_trip() -> None:
    """OAuthProvider, UserClaims, and AuthSession round-trip cleanly over Protobuf bytes."""
    for provider in (
        OAuthProvider.GOOGLE,
        OAuthProvider.GITHUB,
        OAuthProvider.APPLE,
        OAuthProvider.MICROSOFT,
        OAuthProvider.OIDC,
    ):
        assert oauth_provider_from_proto(oauth_provider_to_proto(provider)) == provider
    assert oauth_provider_to_proto(OAuthProvider.KEYCLOAK) == auth_pb2.O_AUTH_PROVIDER_OIDC
    assert oauth_provider_from_proto(auth_pb2.O_AUTH_PROVIDER_UNSPECIFIED) == OAuthProvider.OIDC

    now = datetime(2026, 12, 1, 20, 0, 0, tzinfo=UTC)
    claims = UserClaims(
        user_id="usr_123",
        email="alice@example.com",
        email_verified=True,
        display_name="Alice",
        avatar_url="https://example.com/alice.png",
        roles=["admin", "editor"],
        tenant_id="org_42",
        custom_claims={"tier": "pro", "seats": 5},
    )
    decoded_claims = user_claims_from_proto(roundtrip_proto_bytes(user_claims_to_proto(claims)))
    assert decoded_claims == claims

    session = AuthSession(
        access_token="jwt.access.token",
        refresh_token="jwt.refresh.token",
        token_type="Bearer",
        expires_at=now,
        user=claims,
    )
    decoded_session = auth_session_from_proto(roundtrip_proto_bytes(auth_session_to_proto(session)))
    assert decoded_session == session


def test_storage_codecs_round_trip() -> None:
    """StorageObjectMeta and SignedUrlResponse round-trip with timestamps and metadata."""
    created = datetime(2026, 12, 1, 18, 0, 0, tzinfo=UTC)
    updated = datetime(2026, 12, 1, 19, 30, 0, tzinfo=UTC)
    meta = StorageObjectMeta(
        key="docs/guide.pdf",
        bucket="mono-magic-assets",
        content_type="application/pdf",
        size_bytes=4096,
        etag='"abc123"',
        created_at=created,
        updated_at=updated,
        metadata={"author": "team"},
    )
    decoded_meta = storage_object_meta_from_proto(
        roundtrip_proto_bytes(storage_object_meta_to_proto(meta))
    )
    assert decoded_meta == meta

    signed = SignedUrlResponse(
        url="https://storage.example.com/signed/docs/guide.pdf?sig=xyz",
        expires_at=updated,
        method="PUT",
        headers={"x-amz-acl": "private"},
    )
    decoded_signed = signed_url_response_from_proto(
        roundtrip_proto_bytes(signed_url_response_to_proto(signed))
    )
    assert decoded_signed == signed

    # Fallback invalid method defaults safely to GET
    raw_signed = storage_pb2.SignedUrlResponse(
        url="https://storage.example.com/x",
        method="PATCH",
    )
    assert signed_url_response_from_proto(raw_signed).method == "GET"


def test_realtime_and_payment_codecs_round_trip() -> None:
    """RealtimeEnvelope, PresenceState, Money, and PaymentIntent round-trip cleanly."""
    ts = datetime(2026, 12, 1, 21, 0, 0, tzinfo=UTC)
    envelope = RealtimeEnvelope(
        message_id="msg-1",
        channel="room:physics",
        event="quiz.answered",
        payload={"score": 95, "correct": True},
        sender_id="usr_1",
        timestamp=ts,
        metadata={"trace_id": "tr-1"},
    )
    decoded_env = realtime_envelope_from_proto(
        roundtrip_proto_bytes(realtime_envelope_to_proto(envelope))
    )
    assert decoded_env == envelope

    # Scalar payload fallback wraps into {"value": ...}
    scalar_env = realtime_pb2.RealtimeEnvelope(channel="room:1", event="ping")
    scalar_env.payload.string_value = "hello"
    assert realtime_envelope_from_proto(scalar_env).payload == {"value": "hello"}

    presence = PresenceState(
        channel="room:physics",
        user_id="usr_1",
        status="online",
        metadata={"view": "chapter-2"},
        last_seen_at=ts,
    )
    decoded_presence = presence_state_from_proto(
        roundtrip_proto_bytes(presence_state_to_proto(presence))
    )
    assert decoded_presence == presence

    money = Money(amount_minor=4999, currency="usd")
    decoded_money = money_from_proto(roundtrip_proto_bytes(money_to_proto(money)))
    assert decoded_money == money

    for status in PaymentStatus:
        assert payment_status_from_proto(payment_status_to_proto(status)) == status
    assert (
        payment_status_from_proto(payments_pb2.PAYMENT_STATUS_UNSPECIFIED)
        == PaymentStatus.REQUIRES_PAYMENT_METHOD
    )

    intent = PaymentIntent(
        id="pi_001",
        amount=money,
        status=PaymentStatus.SUCCEEDED,
        customer_id="cus_001",
        client_secret="pi_001_secret",
        description="Annual subscription",
        metadata={"plan": "pro"},
        created_at=ts,
        updated_at=ts,
    )
    decoded_intent = payment_intent_from_proto(
        roundtrip_proto_bytes(payment_intent_to_proto(intent))
    )
    assert decoded_intent == intent


def test_reflective_dtos_and_codecs_round_trip() -> None:
    """Reflective DTOs and reflective.proto codecs round-trip with full fidelity."""
    assert source_kind_from_proto(source_kind_to_proto(SourceKind.WIKIPEDIA)) == (
        SourceKind.WIKIPEDIA
    )
    assert source_kind_from_proto(source_kind_to_proto(SourceKind.MARKDOWN)) == (
        SourceKind.MARKDOWN
    )
    assert source_kind_to_proto(SourceKind.RAW_TEXT) == reflective_pb2.CONTENT_SOURCE_TYPE_MARKDOWN
    assert source_kind_to_proto(SourceKind.EPUB) == reflective_pb2.CONTENT_SOURCE_TYPE_BOOK
    assert source_kind_from_proto(reflective_pb2.CONTENT_SOURCE_TYPE_BOOK) == SourceKind.PDF

    for level in BloomLevel:
        assert bloom_level_from_proto(bloom_level_to_proto(level)) == level
    assert bloom_level_from_proto(reflective_pb2.BLOOM_LEVEL_UNSPECIFIED) == BloomLevel.UNDERSTAND

    topic = TopicSummaryDTO(
        id="topic-relativity",
        title="General Relativity",
        slug="general-relativity",
        source_kind=SourceKind.WIKIPEDIA,
        paragraph_count=6,
        keyword_count=2,
        approved_keyword_count=2,
        keywords=["spacetime", "geodesic"],
        status=IngestionStatus.READY,
    )
    decoded_topic = topic_summary_from_proto(
        roundtrip_proto_bytes(topic_summary_to_proto(topic)),
        slug="general-relativity",
    )
    assert decoded_topic.id == topic.id
    assert decoded_topic.title == topic.title
    assert decoded_topic.source_kind == topic.source_kind
    assert decoded_topic.paragraph_count == topic.paragraph_count
    assert decoded_topic.keywords == topic.keywords

    q_id = uuid4()
    mcq = MCQQuestionDTO(
        id=q_id,
        paragraph_index=2,
        keyword="event horizon",
        prompt="What boundary marks the point of no return around a black hole?",
        correct_answer="Event horizon",
        distractors=["Photon sphere", "Accretion disk", "Ergosphere"],
        bloom_level=BloomLevel.ANALYZE,
        explanation="Nothing inside the event horizon can escape gravity.",
    )
    decoded_mcq = mcq_question_from_proto(
        roundtrip_proto_bytes(mcq_question_to_proto(mcq)),
        keyword="event horizon",
    )
    assert decoded_mcq.id == q_id
    assert decoded_mcq.paragraph_index == 2
    assert decoded_mcq.correct_answer == "Event horizon"
    assert decoded_mcq.distractors == ["Photon sphere", "Accretion disk", "Ergosphere"]
    assert decoded_mcq.bloom_level == BloomLevel.ANALYZE
    assert decoded_mcq.explanation == mcq.explanation

    # Non-UUID string ID and empty options fallback
    raw_mcq = reflective_pb2.McqQuestion(id="legacy-q-1", chapter_index=1, prompt="Test?")
    fallback_mcq = mcq_question_from_proto(raw_mcq)
    assert fallback_mcq.paragraph_index == 0
    assert len(fallback_mcq.distractors) == 3

    grade = SubjectiveGradeResult(
        question_id=q_id,
        similarity_score=0.82,
        band=GradeBand.CORRECT,
        feedback="Strong conceptual explanation.",
        reference_answer="An event horizon is the boundary beyond which nothing can escape.",
        final_score=0.88,
        used_llm_rubric=True,
    )
    decoded_grade = subjective_grade_result_from_proto(
        roundtrip_proto_bytes(subjective_grade_result_to_proto(grade)),
        question_id=q_id,
        reference_answer=grade.reference_answer,
    )
    assert decoded_grade.question_id == q_id
    assert abs(decoded_grade.similarity_score - 0.82) < 1e-6
    assert abs((decoded_grade.final_score or 0.0) - 0.88) < 1e-6
    assert decoded_grade.band == GradeBand.CORRECT
    assert decoded_grade.used_llm_rubric is True
    assert decoded_grade.feedback == "Strong conceptual explanation."

    # Verify remaining reflective DTOs construct cleanly
    req = ContentSourceRequest(kind=SourceKind.MARKDOWN, title="Notes", raw_content="Body text.")
    para = ParagraphDTO(index=0, heading="Intro", text="Cleaned text.")
    kw = KeywordDTO(term="entropy", paragraph_indices=[0])
    subj_q = SubjectiveQuestionDTO(
        keyword="entropy",
        prompt="Explain entropy.",
        reference_sentences=["Entropy measures disorder."],
    )
    bundle = ChapterQuestionBundle(
        concepts=["entropy"],
        mcqs=[
            SmartMCQItem(
                paragraph_index=0,
                concept="entropy",
                bloom_level=BloomLevel.APPLY,
                question_stem="Which process increases entropy?",
                correct_answer="Free expansion of an ideal gas",
                distractors=[
                    DistractorChoice(text="Reversible adiabatic", misconception_note="Isentropic."),
                    DistractorChoice(text="Isochoric cooling", misconception_note="Lowers S."),
                    DistractorChoice(text="Crystallization", misconception_note="Orders lattice."),
                ],
                explanation="Irreversible expansion increases total entropy.",
            )
        ],
        subjective_questions=[
            SmartSubjectiveItem(
                concept="entropy",
                prompt="Explain the second law of thermodynamics.",
                model_answer="Total entropy of an isolated system never decreases.",
                rubric_key_points=["Isolated system", "Non-decreasing entropy"],
            )
        ],
    )
    assert req.title == "Notes"
    assert para.index == 0
    assert kw.term == "entropy"
    assert subj_q.keyword == "entropy"
    assert len(bundle.mcqs) == 1
