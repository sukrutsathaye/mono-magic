"""Background topic ingestion with progress fan-out for Server-Sent Events."""

from __future__ import annotations

import asyncio
import logging
from collections import defaultdict

from py_data_access_interfaces import Err
from py_data_access_interfaces.reflective import (
    ContentSourceRequest,
    IngestionStatus,
    SourceKind,
)
from py_reflective_nlp import ContentSourceRegistry

from .content import ContentPipeline, build_topic_content
from .records import TopicRecord, utc_now
from .store import ReflectiveStore
from .wire import IngestionEventOut

logger = logging.getLogger("api_reflective_learning.ingestion")

TERMINAL = frozenset({IngestionStatus.READY, IngestionStatus.FAILED})
PROGRESS: dict[IngestionStatus, int] = {
    IngestionStatus.PENDING: 0,
    IngestionStatus.SCRAPING: 10,
    IngestionStatus.EXTRACTING: 40,
    IngestionStatus.GENERATING: 70,
    IngestionStatus.READY: 100,
    IngestionStatus.FAILED: 100,
}


def event_for(topic: TopicRecord, message: str | None = None) -> IngestionEventOut:
    """Snapshot event for a topic's current status."""
    return IngestionEventOut(
        topic_id=topic.id,
        status=topic.status,
        progress_percent=PROGRESS[topic.status],
        message=message if message is not None else topic.status_message,
    )


class ProgressBroker:
    """In-process pub/sub of ingestion events, keyed by topic id.

    Single-instance only: a multi-replica deployment would swap this for Postgres
    ``LISTEN/NOTIFY`` or Supabase Realtime behind the same two methods.
    """

    def __init__(self) -> None:
        """Start with no subscribers."""
        self._subscribers: dict[str, set[asyncio.Queue[IngestionEventOut]]] = defaultdict(set)

    def subscribe(self, topic_id: str) -> asyncio.Queue[IngestionEventOut]:
        """Register a queue that receives every later event for ``topic_id``."""
        queue: asyncio.Queue[IngestionEventOut] = asyncio.Queue()
        self._subscribers[topic_id].add(queue)
        return queue

    def unsubscribe(self, topic_id: str, queue: asyncio.Queue[IngestionEventOut]) -> None:
        """Stop delivering events to ``queue``."""
        subscribers = self._subscribers.get(topic_id)
        if subscribers is not None:
            subscribers.discard(queue)
            if not subscribers:
                del self._subscribers[topic_id]

    def publish(self, event: IngestionEventOut) -> None:
        """Deliver ``event`` to current subscribers of its topic."""
        for queue in self._subscribers.get(event.topic_id, ()):
            queue.put_nowait(event)


class IngestionService:
    """Runs ingestion jobs as background tasks and reports their progress."""

    def __init__(
        self,
        store: ReflectiveStore,
        registry: ContentSourceRegistry,
        broker: ProgressBroker,
        pipeline: ContentPipeline | None = None,
    ) -> None:
        """Create the service.

        Args:
            store: Repository bundle that ingestion writes topics and content into.
            registry: Content sources that fetch paragraphs for a request.
            broker: Broker that receives a progress event for every status change.
            pipeline: Keyword and question strategy; ``None`` uses the statistical one.
        """
        self._pipeline = pipeline
        self._store = store
        self._registry = registry
        self.broker = broker
        self._tasks: set[asyncio.Task[None]] = set()

    def start(self, topic: TopicRecord, request: ContentSourceRequest) -> asyncio.Task[None]:
        """Schedule ingestion of ``topic`` from ``request``."""
        task = asyncio.create_task(self._run(topic, request), name=f"ingest-{topic.id}")
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task

    async def aclose(self) -> None:
        """Cancel unfinished jobs (on shutdown)."""
        for task in list(self._tasks):
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)

    async def _set_status(
        self, topic_id: str, status: IngestionStatus, message: str | None = None
    ) -> None:
        """Update a topic's status and publish the matching progress event.

        Failures are logged rather than raised so a background job never crashes.

        Args:
            topic_id: Topic to update.
            status: New ingestion status.
            message: Optional status message shown to the user.
        """
        updated = await self._store.topics.update(
            topic_id, {"status": status, "status_message": message, "updated_at": utc_now()}
        )
        if isinstance(updated, Err):
            logger.warning("Could not update topic %s: %s", topic_id, updated.error.message)
            return
        self.broker.publish(event_for(updated.value, message))

    async def _run(self, topic: TopicRecord, request: ContentSourceRequest) -> None:
        """Fetch, process and store one topic, reporting each stage.

        Any error moves the topic to ``FAILED`` with the error message.

        Args:
            topic: Topic record created when the job was accepted.
            request: Where to fetch the source text from.
        """
        try:
            await self._set_status(topic.id, IngestionStatus.SCRAPING, "Fetching the source.")
            paragraphs = await self._registry.fetch_paragraphs(request)
            if isinstance(paragraphs, Err):
                await self._set_status(topic.id, IngestionStatus.FAILED, paragraphs.error.message)
                return
            if not paragraphs.value:
                await self._set_status(topic.id, IngestionStatus.FAILED, "No paragraphs found.")
                return

            async def on_stage(status: IngestionStatus) -> None:
                """Publish each processing stage as a status update."""
                await self._set_status(topic.id, status)

            built = await build_topic_content(
                self._store, topic, paragraphs.value, pipeline=self._pipeline, on_stage=on_stage
            )
            if isinstance(built, Err):
                await self._set_status(topic.id, IngestionStatus.FAILED, built.error.message)
                return
            await self._set_status(
                topic.id, IngestionStatus.READY, f"Ready: {built.value.paragraph_count} paragraphs."
            )
        except asyncio.CancelledError:
            raise
        except Exception:  # pragma: no cover - defensive: never leave a topic stuck
            logger.exception("Ingestion of %s crashed", topic.id)
            await self._set_status(topic.id, IngestionStatus.FAILED, "Unexpected error.")


def source_request(
    kind: SourceKind, title: str, query_or_uri: str | None, raw_content: str | None
) -> ContentSourceRequest:
    """Build the provider request for an ingestion body."""
    return ContentSourceRequest(
        kind=kind,
        title=title,
        query_or_uri=(query_or_uri or title) if kind == SourceKind.WIKIPEDIA else query_or_uri,
        raw_content=raw_content,
    )
