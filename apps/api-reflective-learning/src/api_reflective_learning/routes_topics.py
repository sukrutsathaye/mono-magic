"""Read endpoints for topics, chapters, keywords and subjective questions."""

from __future__ import annotations

import math
from typing import Annotated, Literal

from fastapi import APIRouter, Path, Query, Request
from py_data_access_interfaces import (
    ErrorCode,
    FilterOperator,
    FilterSpec,
    QuerySpec,
    SortDirection,
    SortSpec,
)
from py_data_access_interfaces.reflective import IngestionStatus

from .auth import ADMIN, TEACHER, CurrentUser, TeacherUser
from .errors import ERROR_RESPONSES, ApiError, unwrap
from .records import TopicRecord
from .store import ReflectiveStore, eq, find_all
from .wire import (
    ChapterPageOut,
    KeywordOut,
    MeOut,
    Page,
    ParagraphOut,
    SubjectiveQuestionOut,
    TopicSummaryOut,
)

router = APIRouter(prefix="/api/v1", responses=ERROR_RESPONSES)

TopicId = Annotated[str, Path(min_length=1, max_length=200, alias="topicId")]

_SORT_FIELDS: dict[str, str] = {
    "title": "title",
    "updatedAt": "updated_at",
    "paragraphCount": "paragraph_count",
}


def store_of(request: Request) -> ReflectiveStore:
    """Return the app's ``ReflectiveStore`` from request state."""
    store: ReflectiveStore = request.app.state.services.store
    return store


async def load_topic(store: ReflectiveStore, topic_id: str) -> TopicRecord:
    """Load a topic or raise a ``NOT_FOUND`` API error.

    Args:
        store: Repository bundle.
        topic_id: Topic to load.

    Returns:
        The stored topic.

    Raises:
        ApiError: ``NOT_FOUND`` when no topic has this id.
    """
    found = unwrap(await store.topics.find_by_id(topic_id))
    if found is None:
        raise ApiError.of(ErrorCode.NOT_FOUND, f"Topic {topic_id!r} was not found.")
    return found


def _summary(topic: TopicRecord) -> TopicSummaryOut:
    """Convert a stored topic into its list-view summary."""
    return TopicSummaryOut.model_validate(topic.model_dump())


@router.get("/me", response_model=MeOut, tags=["auth"], summary="Current user")
async def me(user: CurrentUser) -> MeOut:
    """Return the verified identity and roles from the access token."""
    return MeOut(
        user_id=user.user_id, email=user.email, display_name=user.display_name, roles=user.roles
    )


@router.get(
    "/topics",
    response_model=Page[TopicSummaryOut],
    response_model_by_alias=True,
    response_model_exclude_none=True,
    tags=["topics"],
    summary="List topics",
)
async def list_topics(
    request: Request,
    _user: CurrentUser,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    cursor: Annotated[str | None, Query(pattern=r"^\d+$")] = None,
    search: Annotated[str | None, Query(max_length=200)] = None,
    status: IngestionStatus | None = None,
    sort_by: Annotated[
        Literal["title", "updatedAt", "paragraphCount"], Query(alias="sortBy")
    ] = "title",
    sort_dir: Annotated[Literal["asc", "desc"], Query(alias="sortDir")] = "asc",
) -> Page[TopicSummaryOut]:
    """Page through topics, optionally filtered by title text and status.

    ``cursor`` is the ``nextCursor`` of a previous page and overrides ``offset``.
    """
    filters: list[FilterSpec] = []
    if search and search.strip():
        filters.append(
            FilterSpec(field="title", operator=FilterOperator.CONTAINS, value=search.strip())
        )
    if status is not None:
        filters.append(eq("status", status.value))
    page = unwrap(
        await store_of(request).topics.find_many(
            QuerySpec(
                filters=filters,
                sorts=[SortSpec(field=_SORT_FIELDS[sort_by], direction=SortDirection(sort_dir))],
                limit=limit,
                offset=int(cursor) if cursor is not None else offset,
            )
        )
    )
    return Page[TopicSummaryOut](
        items=[_summary(t) for t in page.items],
        total=page.total,
        next_cursor=page.next_cursor,
        has_more=page.has_more,
    )


@router.get(
    "/topics/{topicId}/chapters",
    response_model=ChapterPageOut,
    response_model_by_alias=True,
    tags=["topics"],
    summary="Read a chapter",
)
async def get_chapters(
    request: Request,
    _user: CurrentUser,
    topic_id: TopicId,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50, alias="pageSize")] = 10,
) -> ChapterPageOut:
    """Return one page ("chapter") of a topic's paragraphs in reading order."""
    store = store_of(request)
    await load_topic(store, topic_id)
    paragraphs = unwrap(
        await find_all(store.paragraphs, [eq("topic_id", topic_id)], sort_field="index")
    )
    start = (page - 1) * page_size
    chunk = paragraphs[start : start + page_size]
    return ChapterPageOut(
        topic_id=topic_id,
        page=page,
        page_size=page_size,
        total_paragraphs=len(paragraphs),
        total_chapters=math.ceil(len(paragraphs) / page_size),
        paragraphs=[ParagraphOut(index=p.index, heading=p.heading, text=p.text) for p in chunk],
    )


@router.get(
    "/topics/{topicId}/subjective-questions",
    response_model=list[SubjectiveQuestionOut],
    response_model_by_alias=True,
    tags=["questions"],
    summary="List subjective questions",
)
async def list_subjective_questions(
    request: Request, user: CurrentUser, topic_id: TopicId
) -> list[SubjectiveQuestionOut]:
    """List a topic's open-ended questions.

    Teachers and admins see every question. Students see the approved ones, or the
    generated ones while a teacher has approved none yet.
    """
    store = store_of(request)
    await load_topic(store, topic_id)
    questions = unwrap(await find_all(store.subjective_questions, [eq("topic_id", topic_id)]))
    if not set(user.roles) & {TEACHER, ADMIN}:
        approved = [q for q in questions if q.approved]
        questions = approved or questions
    return [SubjectiveQuestionOut.model_validate(q.model_dump()) for q in questions]


@router.get(
    "/topics/{topicId}/curation/keywords",
    response_model=list[KeywordOut],
    response_model_by_alias=True,
    tags=["curation"],
    summary="List keywords for curation",
)
async def list_keywords_for_curation(
    request: Request, _teacher: TeacherUser, topic_id: TopicId
) -> list[KeywordOut]:
    """List a topic's candidate keywords, most frequent first (teachers and admins)."""
    store = store_of(request)
    await load_topic(store, topic_id)
    keywords = unwrap(await find_all(store.keywords, [eq("topic_id", topic_id)]))
    keywords.sort(key=lambda k: (-k.frequency, k.term.lower()))
    return [KeywordOut.model_validate(k.model_dump()) for k in keywords]
