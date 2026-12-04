"""camelCase JSON models matching the TypeScript client in ``ts-reflective-api``.

Every response model serializes by alias, so Python code uses snake_case while the
wire format stays camelCase.
"""

from __future__ import annotations

from datetime import datetime
from typing import Annotated

from py_data_access_interfaces.reflective import GradeBand, IngestionStatus, SourceKind
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel
from pydantic.json_schema import SkipJsonSchema

MAX_QUIZ_QUESTIONS = 200
"""Most questions one MCQ quiz may hold."""


class CamelModel(BaseModel):
    """Base model with camelCase aliases that also accepts snake_case input."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class ErrorOut(CamelModel):
    """Error body for every non-2xx response."""

    code: str = Field(..., description="Canonical `ErrorCode`, e.g. `NOT_FOUND`.")
    message: str
    retryable: bool = False


class Page[TItem](CamelModel):
    """Offset-paginated list (`PaginatedResult` in the TS contracts)."""

    items: list[TItem]
    total: int
    next_cursor: str | SkipJsonSchema[None] = Field(
        default=None, description="Pass back as `cursor`; omitted on the last page."
    )
    has_more: bool


class TopicSummaryOut(CamelModel):
    """`ReflectiveTopicSummaryDTO`."""

    id: str
    title: str
    slug: str
    source_kind: SourceKind
    paragraph_count: int
    keyword_count: int
    approved_keyword_count: int
    status: IngestionStatus
    updated_at: datetime


class ParagraphOut(CamelModel):
    """`ReflectiveParagraphDTO`."""

    index: int
    heading: str | None = None
    text: str


class ChapterPageOut(CamelModel):
    """`TopicChapterPageDTO`: one page of paragraphs (a "chapter")."""

    topic_id: str
    page: int
    page_size: int
    total_paragraphs: int
    total_chapters: int
    paragraphs: list[ParagraphOut]


class KeywordOut(CamelModel):
    """`ReflectiveKeywordDTO`."""

    id: str
    term: str
    paragraph_indices: list[int]
    is_person: bool
    pos_pattern: str
    frequency: int
    approved: bool | None = None


class SubjectiveQuestionOut(CamelModel):
    """`ReflectiveSubjectiveQuestionDTO`."""

    id: str
    keyword: str
    prompt: str
    reference_sentences: list[str]
    approved: bool


class MeOut(CamelModel):
    """The signed-in user as the API sees them."""

    user_id: str
    email: str | None = None
    display_name: str | None = None
    roles: list[str]


class McqOptionOut(CamelModel):
    """`ReflectiveMcqOptionDTO`."""

    id: str
    text: str


class McqQuestionOut(CamelModel):
    """`ReflectiveMcqQuestionDTO`: a question without its answer key."""

    id: str
    paragraph_index: int
    keyword: str
    prompt: str
    options: list[McqOptionOut]


class McqQuizCreateIn(CamelModel):
    """Body of `POST /topics/{topicId}/quizzes/mcq`."""

    max_paragraph_index: int = Field(..., ge=0, description="Last paragraph the student read.")
    count: Annotated[int, Field(ge=1, le=MAX_QUIZ_QUESTIONS)] | SkipJsonSchema[None] = Field(
        default=None,
        description="Questions to draw; omit to get every unseen question read so far.",
    )


class McqQuizSessionOut(CamelModel):
    """`ReflectiveMcqQuizSessionDTO`."""

    session_id: str
    topic_id: str
    max_paragraph_index: int
    questions: list[McqQuestionOut]


class McqAnswerIn(CamelModel):
    """`McqAnswerSubmissionItem`: the chosen option text for one question."""

    question_id: str = Field(..., min_length=1)
    selected_answer: str = Field(..., max_length=500)


class McqQuizSubmitIn(CamelModel):
    """Body of `POST /quizzes/mcq/{sessionId}/submit`."""

    answers: list[McqAnswerIn] = Field(..., min_length=1, max_length=MAX_QUIZ_QUESTIONS)


class McqEvaluationOut(CamelModel):
    """`McqQuestionEvaluationDTO`."""

    question_id: str
    paragraph_index: int = Field(..., description="Source paragraph, for a link back to it.")
    prompt: str
    selected_answer: str
    correct_answer: str
    is_correct: bool
    explanation: str | SkipJsonSchema[None] = None


class McqQuizResultOut(CamelModel):
    """`McqQuizSubmissionResultDTO`."""

    session_id: str
    correct_count: int
    total_count: int
    score_percent: float
    evaluations: list[McqEvaluationOut]


class McqAvailabilityOut(CamelModel):
    """`ReflectiveMcqAvailabilityDTO`: questions a student can still be quizzed on."""

    topic_id: str
    max_paragraph_index: int
    total_count: int = Field(..., description="Questions on paragraphs read so far.")
    unseen_count: int = Field(..., description="Of those, questions not in a submitted quiz.")


class TopicProgressOut(CamelModel):
    """`ReflectiveTopicProgressDTO`: a student's chapters and score in one topic."""

    topic_id: str
    chapters_completed: list[int] = Field(..., description="Zero-based, ascending.")
    quizzes_taken: int = Field(..., description="Submitted MCQ quizzes.")
    correct_count: int
    answered_count: int = Field(..., description="Questions graded across submitted quizzes.")
    score_percent: float = Field(..., description="`correct / answered`, 0 before any quiz.")
    updated_at: datetime | SkipJsonSchema[None] = None


class GradeIn(CamelModel):
    """Body of `POST /subjective-questions/{questionId}/grade`."""

    user_answer: str = Field(..., min_length=1, max_length=5000)


class GradeOut(CamelModel):
    """`ReflectiveSubjectiveGradeResultDTO`."""

    question_id: str
    similarity_score: float
    band: GradeBand
    reference_answer: str
    feedback: str | None = None


class KeywordCurateIn(CamelModel):
    """Body of `PATCH /topics/{topicId}/curation/keywords/{keywordId}`."""

    approved: bool


class QuestionCurateIn(CamelModel):
    """Body of `PATCH /topics/{topicId}/curation/questions/{questionId}`."""

    prompt: str | None = Field(default=None, min_length=1, max_length=1000)
    approved: bool


class ExtractorComparisonOut(CamelModel):
    """`ExtractorComparisonDTO`: top terms per keyword extractor."""

    topic_id: str
    extractors: dict[str, list[str]]


class IngestTopicIn(CamelModel):
    """`IngestTopicInput`: body of `POST /topics/ingest`."""

    title: str = Field(..., min_length=1, max_length=200)
    source_kind: SourceKind = SourceKind.WIKIPEDIA
    query_or_uri: str | None = Field(
        default=None, max_length=500, description="Wikipedia article title; defaults to `title`."
    )
    raw_content: str | None = Field(
        default=None, max_length=500_000, description="Text or Markdown for `raw_text`/`markdown`."
    )
    use_llm: bool = Field(
        default=False, description="Reserved: questions currently come from the offline generator."
    )


class IngestAcceptedOut(CamelModel):
    """`IngestTopicAcceptedDTO`."""

    topic_id: str
    title: str
    source_kind: SourceKind
    status: IngestionStatus


class IngestionEventOut(CamelModel):
    """`IngestionProgressEvent`, sent as one SSE `data:` line."""

    topic_id: str
    status: IngestionStatus
    progress_percent: int = Field(..., ge=0, le=100)
    message: str | SkipJsonSchema[None] = None
