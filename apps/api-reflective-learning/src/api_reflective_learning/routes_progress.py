"""A student's progress per topic: chapters completed and overall MCQ score."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Path, Request

from .auth import CurrentUser
from .errors import ERROR_RESPONSES, unwrap
from .records import ReadingProgressRecord, progress_id, utc_now
from .routes_quiz import submitted_sessions
from .routes_topics import TopicId, load_topic, store_of
from .store import ReflectiveStore, eq, find_all
from .wire import TopicProgressOut

router = APIRouter(prefix="/api/v1", responses=ERROR_RESPONSES)

ChapterIndex = Annotated[int, Path(ge=0, le=10_000, alias="chapterIndex")]


async def _progress(
    store: ReflectiveStore, topic_id: str, user_id: str, record: ReadingProgressRecord | None
) -> TopicProgressOut:
    """Combine stored chapters with the score of every submitted quiz.

    Args:
        store: Repository bundle.
        topic_id: Topic the progress belongs to.
        user_id: Student the progress belongs to.
        record: Stored reading progress, if the student finished any chapter.

    Returns:
        The student's progress in the topic.
    """
    sessions = await submitted_sessions(store, topic_id, user_id)
    correct = sum(s.correct_count or 0 for s in sessions)
    answered = sum(len(s.question_ids) for s in sessions)
    return TopicProgressOut(
        topic_id=topic_id,
        chapters_completed=sorted(record.chapters_completed) if record else [],
        quizzes_taken=len(sessions),
        correct_count=correct,
        answered_count=answered,
        score_percent=round(100 * correct / answered, 1) if answered else 0.0,
        updated_at=record.updated_at if record else None,
    )


@router.get(
    "/progress",
    response_model=list[TopicProgressOut],
    response_model_by_alias=True,
    response_model_exclude_none=True,
    tags=["progress"],
    summary="List my progress in every topic",
)
async def list_progress(request: Request, user: CurrentUser) -> list[TopicProgressOut]:
    """Return progress for each topic where the student finished a chapter or a quiz."""
    store = store_of(request)
    records = {
        r.topic_id: r
        for r in unwrap(await find_all(store.reading_progress, [eq("user_id", user.user_id)]))
    }
    sessions = unwrap(await find_all(store.quiz_sessions, [eq("user_id", user.user_id)]))
    quizzed = {s.topic_id for s in sessions if s.submitted_at is not None}
    topic_ids = sorted(set(records) | quizzed)
    return [
        await _progress(store, topic_id, user.user_id, records.get(topic_id))
        for topic_id in topic_ids
    ]


@router.get(
    "/topics/{topicId}/progress",
    response_model=TopicProgressOut,
    response_model_by_alias=True,
    response_model_exclude_none=True,
    tags=["progress"],
    summary="Get my progress in a topic",
)
async def get_topic_progress(
    request: Request, user: CurrentUser, topic_id: TopicId
) -> TopicProgressOut:
    """Return chapters completed and the overall MCQ score in one topic."""
    store = store_of(request)
    await load_topic(store, topic_id)
    record = unwrap(await store.reading_progress.find_by_id(progress_id(user.user_id, topic_id)))
    return await _progress(store, topic_id, user.user_id, record)


@router.put(
    "/topics/{topicId}/progress/chapters/{chapterIndex}",
    response_model=TopicProgressOut,
    response_model_by_alias=True,
    response_model_exclude_none=True,
    tags=["progress"],
    summary="Mark a chapter completed",
)
async def complete_chapter(
    request: Request, user: CurrentUser, topic_id: TopicId, chapter_index: ChapterIndex
) -> TopicProgressOut:
    """Record that the student finished a chapter. Repeating the call changes nothing."""
    store = store_of(request)
    await load_topic(store, topic_id)
    record_id = progress_id(user.user_id, topic_id)
    record = unwrap(await store.reading_progress.find_by_id(record_id))
    if record is None:
        record = unwrap(
            await store.reading_progress.create(
                ReadingProgressRecord(
                    id=record_id,
                    topic_id=topic_id,
                    user_id=user.user_id,
                    chapters_completed=[chapter_index],
                )
            )
        )
    elif chapter_index not in record.chapters_completed:
        record = unwrap(
            await store.reading_progress.update(
                record_id,
                {
                    "chapters_completed": sorted({*record.chapters_completed, chapter_index}),
                    "updated_at": utc_now(),
                },
            )
        )
    return await _progress(store, topic_id, user.user_id, record)
