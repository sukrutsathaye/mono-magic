"""MCQ quizzes and semantic grading of open-ended answers."""

from __future__ import annotations

import hashlib
import random
from typing import Annotated
from uuid import NAMESPACE_URL, UUID, uuid5

from fastapi import APIRouter, Path, Query, Request
from py_data_access_interfaces import ErrorCode
from py_data_access_interfaces.reflective import (
    GradeBand,
    SemanticGrader,
    SubjectiveQuestionDTO,
)

from .auth import CurrentUser
from .errors import ERROR_RESPONSES, ApiError, unwrap
from .records import McqAnswerRecord, McqQuestionRecord, QuizSessionRecord, utc_now
from .routes_topics import TopicId, load_topic, store_of
from .store import ReflectiveStore, eq, find_all
from .wire import (
    GradeIn,
    GradeOut,
    McqAvailabilityOut,
    McqEvaluationOut,
    McqOptionOut,
    McqQuestionOut,
    McqQuizCreateIn,
    McqQuizResultOut,
    McqQuizSessionOut,
    McqQuizSubmitIn,
)

router = APIRouter(prefix="/api/v1", responses=ERROR_RESPONSES)

SessionId = Annotated[str, Path(min_length=1, max_length=100, alias="sessionId")]
QuestionId = Annotated[str, Path(min_length=1, max_length=100, alias="questionId")]
MaxParagraph = Annotated[
    int, Query(ge=0, alias="maxParagraphIndex", description="Last paragraph the student read.")
]

_FEEDBACK: dict[GradeBand, str] = {
    GradeBand.CORRECT: "Great answer: it covers the key idea.",
    GradeBand.LIKELY_CORRECT: "Mostly there. Compare with the reference to sharpen it.",
    GradeBand.LIKELY_WRONG: "Partly related, but it misses the main point.",
    GradeBand.WRONG: "This doesn't match the reference yet. Reread the passage and try again.",
}


def option_id(question_id: str, text: str) -> str:
    """Stable, opaque id for one answer option."""
    return hashlib.sha256(f"{question_id}\x00{text}".encode()).hexdigest()[:12]


def _public_question(question: McqQuestionRecord, rng: random.Random) -> McqQuestionOut:
    """Convert a stored MCQ into the client shape, hiding the answer.

    Args:
        question: Stored question with its correct answer and distractors.
        rng: Random source used to shuffle the options.

    Returns:
        The question with shuffled, de-duplicated options and stable option ids.
    """
    texts = list(dict.fromkeys([question.correct_answer, *question.distractors]))
    rng.shuffle(texts)
    return McqQuestionOut(
        id=question.id,
        paragraph_index=question.paragraph_index,
        keyword=question.keyword,
        prompt=question.prompt,
        options=[McqOptionOut(id=option_id(question.id, t), text=t) for t in texts],
    )


async def _read_questions(
    store: ReflectiveStore, topic_id: str, max_paragraph_index: int
) -> list[McqQuestionRecord]:
    """Return the topic's MCQs on paragraphs ``0..max_paragraph_index``."""
    return [
        q
        for q in unwrap(await find_all(store.mcq_questions, [eq("topic_id", topic_id)]))
        if q.paragraph_index <= max_paragraph_index
    ]


async def submitted_sessions(
    store: ReflectiveStore, topic_id: str, user_id: str
) -> list[QuizSessionRecord]:
    """Return the user's submitted MCQ quizzes on one topic."""
    sessions = unwrap(
        await find_all(store.quiz_sessions, [eq("user_id", user_id), eq("topic_id", topic_id)])
    )
    return [s for s in sessions if s.submitted_at is not None]


async def seen_question_ids(store: ReflectiveStore, topic_id: str, user_id: str) -> set[str]:
    """Return ids of questions the user already answered in a submitted quiz."""
    return {
        question_id
        for session in await submitted_sessions(store, topic_id, user_id)
        for question_id in session.question_ids
    }


@router.get(
    "/topics/{topicId}/quizzes/mcq/availability",
    response_model=McqAvailabilityOut,
    response_model_by_alias=True,
    tags=["quizzes"],
    summary="Count MCQ questions available so far",
)
async def mcq_availability(
    request: Request, user: CurrentUser, topic_id: TopicId, max_paragraph_index: MaxParagraph
) -> McqAvailabilityOut:
    """Count questions on paragraphs read so far, and how many the student hasn't seen."""
    store = store_of(request)
    await load_topic(store, topic_id)
    read = await _read_questions(store, topic_id, max_paragraph_index)
    seen = await seen_question_ids(store, topic_id, user.user_id)
    return McqAvailabilityOut(
        topic_id=topic_id,
        max_paragraph_index=max_paragraph_index,
        total_count=len(read),
        unseen_count=sum(1 for q in read if q.id not in seen),
    )


@router.post(
    "/topics/{topicId}/quizzes/mcq",
    response_model=McqQuizSessionOut,
    response_model_by_alias=True,
    status_code=201,
    tags=["quizzes"],
    summary="Start an MCQ quiz",
)
async def create_mcq_quiz(
    request: Request, user: CurrentUser, topic_id: TopicId, body: McqQuizCreateIn
) -> McqQuizSessionOut:
    """Draw unseen questions from paragraphs read so far, in random order.

    Questions from the student's earlier submitted quizzes on this topic are never
    drawn again. Without ``count`` the quiz holds every unseen question.
    """
    store = store_of(request)
    await load_topic(store, topic_id)
    read = await _read_questions(store, topic_id, body.max_paragraph_index)
    if not read:
        raise ApiError.of(
            ErrorCode.VALIDATION,
            f"No questions cover paragraphs 0-{body.max_paragraph_index} yet. Keep reading.",
        )
    seen = await seen_question_ids(store, topic_id, user.user_id)
    pool = [q for q in read if q.id not in seen]
    if not pool:
        raise ApiError.of(
            ErrorCode.VALIDATION,
            "You have answered every question on what you've read so far. Keep reading.",
        )
    rng = random.Random()
    chosen = rng.sample(pool, min(body.count or len(pool), len(pool)))
    session = unwrap(
        await store.quiz_sessions.create(
            QuizSessionRecord(
                topic_id=topic_id,
                user_id=user.user_id,
                max_paragraph_index=body.max_paragraph_index,
                question_ids=[q.id for q in chosen],
            )
        )
    )
    return McqQuizSessionOut(
        session_id=session.id,
        topic_id=topic_id,
        max_paragraph_index=body.max_paragraph_index,
        questions=[_public_question(q, rng) for q in chosen],
    )


@router.post(
    "/quizzes/mcq/{sessionId}/submit",
    response_model=McqQuizResultOut,
    response_model_by_alias=True,
    response_model_exclude_none=True,
    tags=["quizzes"],
    summary="Submit MCQ answers",
)
async def submit_mcq_quiz(
    request: Request, user: CurrentUser, session_id: SessionId, body: McqQuizSubmitIn
) -> McqQuizResultOut:
    """Grade a quiz once. Unanswered questions count as wrong."""
    store = store_of(request)
    session = unwrap(await store.quiz_sessions.find_by_id(session_id))
    if session is None or session.user_id != user.user_id:
        raise ApiError.of(ErrorCode.NOT_FOUND, f"Quiz session {session_id!r} was not found.")
    if session.submitted_at is not None:
        raise ApiError.of(ErrorCode.CONFLICT, "This quiz was already submitted.")
    selected = {a.question_id: a.selected_answer.strip() for a in body.answers}
    unknown = set(selected) - set(session.question_ids)
    if unknown:
        raise ApiError.of(ErrorCode.VALIDATION, "Answers include questions not in this quiz.")

    evaluations: list[McqEvaluationOut] = []
    graded: list[McqAnswerRecord] = []
    for question_id in session.question_ids:
        question = unwrap(await store.mcq_questions.find_by_id(question_id))
        if question is None:
            continue
        choice = selected.get(question_id, "")
        is_correct = choice.casefold() == question.correct_answer.strip().casefold()
        graded.append(
            McqAnswerRecord(
                question_id=question_id,
                selected_answer=choice,
                correct_answer=question.correct_answer,
                is_correct=is_correct,
            )
        )
        evaluations.append(
            McqEvaluationOut(
                question_id=question_id,
                paragraph_index=question.paragraph_index,
                prompt=question.prompt,
                selected_answer=choice,
                correct_answer=question.correct_answer,
                is_correct=is_correct,
                explanation=question.explanation,
            )
        )
    correct = sum(1 for e in evaluations if e.is_correct)
    unwrap(
        await store.quiz_sessions.update(
            session_id,
            {
                "submitted_at": utc_now(),
                "correct_count": correct,
                "answers": [a.model_dump() for a in graded],
            },
        )
    )
    total = len(evaluations)
    return McqQuizResultOut(
        session_id=session_id,
        correct_count=correct,
        total_count=total,
        score_percent=round(100 * correct / total, 1) if total else 0.0,
        evaluations=evaluations,
    )


def _as_uuid(value: str) -> UUID:
    """Parse ``value`` as a UUID, or derive a stable UUIDv5 from it.

    Lets non-UUID question ids (such as seeded legacy ids) be used as UUID keys.
    """
    try:
        return UUID(value)
    except ValueError:
        return uuid5(NAMESPACE_URL, value)


@router.post(
    "/subjective-questions/{questionId}/grade",
    response_model=GradeOut,
    response_model_by_alias=True,
    tags=["questions"],
    summary="Grade an open-ended answer",
)
async def grade_subjective_answer(
    request: Request, _user: CurrentUser, question_id: QuestionId, body: GradeIn
) -> GradeOut:
    """Score the answer's semantic similarity to the reference sentences."""
    store = store_of(request)
    question = unwrap(await store.subjective_questions.find_by_id(question_id))
    if question is None:
        raise ApiError.of(ErrorCode.NOT_FOUND, f"Question {question_id!r} was not found.")
    grader: SemanticGrader = request.app.state.services.grader
    result = unwrap(
        await grader.grade(
            SubjectiveQuestionDTO(
                id=_as_uuid(question.id),
                keyword=question.keyword,
                prompt=question.prompt,
                reference_sentences=question.reference_sentences,
            ),
            body.user_answer,
        )
    )
    return GradeOut(
        question_id=question_id,
        similarity_score=result.similarity_score,
        band=result.band,
        reference_answer=result.reference_answer,
        feedback=_FEEDBACK[result.band],
    )
