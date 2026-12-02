"""Start topic ingestion and stream its progress as Server-Sent Events."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncGenerator

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from py_data_access_interfaces import ErrorCode
from py_data_access_interfaces.reflective import IngestionStatus, SourceKind

from .auth import CurrentUser, TeacherUser
from .content import slugify
from .errors import ERROR_RESPONSES, ApiError, unwrap
from .ingestion import TERMINAL, IngestionService, event_for, source_request
from .records import TopicRecord
from .routes_topics import TopicId, load_topic, store_of
from .store import eq, find_all
from .wire import IngestAcceptedOut, IngestionEventOut, IngestTopicIn

router = APIRouter(prefix="/api/v1", responses=ERROR_RESPONSES, tags=["ingestion"])

KEEPALIVE_SECONDS = 15.0
_SUPPORTED = {SourceKind.WIKIPEDIA, SourceKind.RAW_TEXT, SourceKind.MARKDOWN}


def _ingestion(request: Request) -> IngestionService:
    """Return the app's ``IngestionService`` from request state."""
    service: IngestionService = request.app.state.services.ingestion
    return service


@router.post(
    "/topics/ingest",
    response_model=IngestAcceptedOut,
    response_model_by_alias=True,
    status_code=202,
    summary="Ingest a new topic",
)
async def ingest_topic(
    request: Request, teacher: TeacherUser, body: IngestTopicIn
) -> IngestAcceptedOut:
    """Create a topic and build it in the background; follow `/topics/{id}/events`."""
    if body.source_kind not in _SUPPORTED:
        raise ApiError.of(
            ErrorCode.VALIDATION, f"Source kind {body.source_kind.value!r} is not supported yet."
        )
    if body.source_kind != SourceKind.WIKIPEDIA and not (body.raw_content or "").strip():
        raise ApiError.of(ErrorCode.VALIDATION, "rawContent is required for text and Markdown.")
    store = store_of(request)
    slug = slugify(body.title)
    clash = unwrap(await find_all(store.topics, [eq("slug", slug)]))
    if clash:
        raise ApiError.of(ErrorCode.CONFLICT, f"A topic with slug {slug!r} already exists.")
    topic = unwrap(
        await store.topics.create(
            TopicRecord(
                title=body.title.strip(),
                slug=slug,
                source_kind=body.source_kind,
                status=IngestionStatus.PENDING,
                owner_id=teacher.user_id,
            )
        )
    )
    _ingestion(request).start(
        topic, source_request(body.source_kind, body.title, body.query_or_uri, body.raw_content)
    )
    return IngestAcceptedOut(
        topic_id=topic.id, title=topic.title, source_kind=topic.source_kind, status=topic.status
    )


def _sse(event: IngestionEventOut) -> str:
    """Format an ingestion event as one Server-Sent Events ``data:`` frame."""
    return f"data: {event.model_dump_json(by_alias=True, exclude_none=True)}\n\n"


@router.get(
    "/topics/{topicId}/events",
    summary="Stream ingestion progress",
    response_class=StreamingResponse,
    responses={
        200: {
            "model": IngestionEventOut,
            "content": {"text/event-stream": {}},
            "description": "SSE stream; each `data:` line is one `IngestionEventOut` object.",
        }
    },
)
async def ingestion_events(
    request: Request, _user: CurrentUser, topic_id: TopicId
) -> StreamingResponse:
    """Send the current status, then each change until the topic is ready or failed."""
    store = store_of(request)
    await load_topic(store, topic_id)
    broker = _ingestion(request).broker
    queue = broker.subscribe(topic_id)

    async def stream() -> AsyncGenerator[str]:
        """Yield the current status, then each new event until a terminal status.

        Sends a keep-alive comment whenever no event arrives within
        ``KEEPALIVE_SECONDS`` and unsubscribes when the client disconnects.
        """
        try:
            current = await load_topic(store, topic_id)
            yield _sse(event_for(current))
            if current.status in TERMINAL:
                return
            while True:
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=KEEPALIVE_SECONDS)
                except TimeoutError:
                    yield ": keep-alive\n\n"
                    continue
                yield _sse(event)
                if event.status in TERMINAL:
                    return
        finally:
            broker.unsubscribe(topic_id, queue)

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
