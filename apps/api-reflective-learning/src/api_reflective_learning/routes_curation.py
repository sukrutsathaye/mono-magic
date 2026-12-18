"""Teacher curation of keywords and subjective questions, plus extractor debugging."""

from __future__ import annotations

import asyncio
from typing import Annotated

from fastapi import APIRouter, Path, Request
from py_data_access_interfaces import ErrorCode
from py_utils_nlp import (
    extract_keywords_textrank,
    extract_keywords_tfidf,
    extract_keywords_yake,
)

from .auth import TeacherUser
from .errors import ERROR_RESPONSES, ApiError, unwrap
from .records import utc_now
from .routes_topics import TopicId, load_topic, store_of
from .store import ReflectiveStore, eq, find_all
from .wire import (
    ExtractorComparisonOut,
    KeywordCurateIn,
    KeywordOut,
    QuestionCurateIn,
    SubjectiveQuestionOut,
)

router = APIRouter(prefix="/api/v1", responses=ERROR_RESPONSES, tags=["curation"])

KeywordId = Annotated[str, Path(min_length=1, max_length=100, alias="keywordId")]
QuestionId = Annotated[str, Path(min_length=1, max_length=100, alias="questionId")]

EXTRACTOR_TOP_K = 15


async def _refresh_approved_count(store: ReflectiveStore, topic_id: str) -> None:
    """Recount a topic's approved keywords and store the total on the topic.

    Args:
        store: Repository bundle.
        topic_id: Topic whose ``approved_keyword_count`` is refreshed.
    """
    keywords = unwrap(await find_all(store.keywords, [eq("topic_id", topic_id)]))
    unwrap(
        await store.topics.update(
            topic_id,
            {
                "approved_keyword_count": sum(1 for k in keywords if k.approved),
                "updated_at": utc_now(),
            },
        )
    )


@router.patch(
    "/topics/{topicId}/curation/keywords/{keywordId}",
    response_model=KeywordOut,
    response_model_by_alias=True,
    summary="Approve or reject a keyword",
)
async def curate_keyword(
    request: Request,
    _teacher: TeacherUser,
    topic_id: TopicId,
    keyword_id: KeywordId,
    body: KeywordCurateIn,
) -> KeywordOut:
    """Record a teacher's decision on one keyword and refresh the topic's count."""
    store = store_of(request)
    await load_topic(store, topic_id)
    keyword = unwrap(await store.keywords.find_by_id(keyword_id))
    if keyword is None or keyword.topic_id != topic_id:
        raise ApiError.of(ErrorCode.NOT_FOUND, f"Keyword {keyword_id!r} was not found.")
    updated = unwrap(await store.keywords.update(keyword_id, {"approved": body.approved}))
    await _refresh_approved_count(store, topic_id)
    return KeywordOut.model_validate(updated.model_dump())


@router.patch(
    "/topics/{topicId}/curation/questions/{questionId}",
    response_model=SubjectiveQuestionOut,
    response_model_by_alias=True,
    summary="Edit or approve a subjective question",
)
async def curate_subjective_question(
    request: Request,
    _teacher: TeacherUser,
    topic_id: TopicId,
    question_id: QuestionId,
    body: QuestionCurateIn,
) -> SubjectiveQuestionOut:
    """Approve or reject a question, optionally rewording its prompt."""
    store = store_of(request)
    await load_topic(store, topic_id)
    question = unwrap(await store.subjective_questions.find_by_id(question_id))
    if question is None or question.topic_id != topic_id:
        raise ApiError.of(ErrorCode.NOT_FOUND, f"Question {question_id!r} was not found.")
    patch: dict[str, object] = {"approved": body.approved}
    if body.prompt is not None:
        patch["prompt"] = body.prompt.strip()
    updated = unwrap(await store.subjective_questions.update(question_id, patch))
    return SubjectiveQuestionOut.model_validate(updated.model_dump())


@router.get(
    "/topics/{topicId}/debug/extractors",
    response_model=ExtractorComparisonOut,
    response_model_by_alias=True,
    summary="Compare keyword extractors",
)
async def compare_extractors(
    request: Request, _teacher: TeacherUser, topic_id: TopicId
) -> ExtractorComparisonOut:
    """Top terms from TF-IDF, TextRank and YAKE side by side, plus the stored keywords."""
    store = store_of(request)
    await load_topic(store, topic_id)
    paragraphs = unwrap(
        await find_all(store.paragraphs, [eq("topic_id", topic_id)], sort_field="index")
    )
    texts = [p.text for p in paragraphs]
    full_text = "\n\n".join(texts)

    def run() -> dict[str, list[str]]:
        """Run the three keyword extractors (CPU-bound, so called in a thread)."""
        return {
            "tfidf": [k.term for k in extract_keywords_tfidf(texts, top_k=EXTRACTOR_TOP_K)],
            "textrank": [
                k.term for k in extract_keywords_textrank(full_text, top_k=EXTRACTOR_TOP_K)
            ],
            "yake": [k.term for k in extract_keywords_yake(full_text, top_k=EXTRACTOR_TOP_K)],
        }

    empty: dict[str, list[str]] = {"tfidf": [], "textrank": [], "yake": []}
    extractors = await asyncio.to_thread(run) if texts else empty
    stored = unwrap(await find_all(store.keywords, [eq("topic_id", topic_id)]))
    stored.sort(key=lambda k: (-k.frequency, k.term.lower()))
    extractors["hybrid"] = [k.term for k in stored[:EXTRACTOR_TOP_K]]
    return ExtractorComparisonOut(topic_id=topic_id, extractors=extractors)
