"""Entities the API stores, one JSONB document per row in the ``reflective`` schema.

Records use snake_case field names; equality filters such as ``topic_id`` match the
expression indexes created by the Supabase migrations.
"""

from __future__ import annotations

from datetime import UTC, datetime
from uuid import uuid4

from py_data_access_interfaces.reflective import IngestionStatus, SourceKind
from pydantic import BaseModel, Field


def utc_now() -> datetime:
    """Return the current UTC time."""
    return datetime.now(UTC)


def new_id() -> str:
    """Return a random identifier for a new record."""
    return str(uuid4())


class TopicRecord(BaseModel):
    """A learning topic and its aggregate counts."""

    id: str = Field(default_factory=new_id)
    title: str = Field(..., min_length=1)
    slug: str = Field(..., min_length=1)
    source_kind: SourceKind = SourceKind.WIKIPEDIA
    status: IngestionStatus = IngestionStatus.PENDING
    origin: str = Field(default="ingested", description="`legacy` for bundled fixtures.")
    owner_id: str | None = Field(default=None, description="Teacher who created the topic.")
    paragraph_count: int = Field(default=0, ge=0)
    keyword_count: int = Field(default=0, ge=0)
    approved_keyword_count: int = Field(default=0, ge=0)
    status_message: str | None = Field(default=None, description="Latest ingestion message.")
    updated_at: datetime = Field(default_factory=utc_now)


class ParagraphRecord(BaseModel):
    """One paragraph of a topic's source text."""

    id: str
    topic_id: str
    index: int = Field(..., ge=0)
    heading: str | None = None
    text: str = Field(..., min_length=1)

    @staticmethod
    def make_id(topic_id: str, index: int) -> str:
        """Deterministic id so re-imports overwrite rather than duplicate."""
        return f"{topic_id}:{index:05d}"


class KeywordRecord(BaseModel):
    """A candidate keyword and the teacher's curation decision."""

    id: str = Field(default_factory=new_id)
    topic_id: str
    term: str = Field(..., min_length=1)
    paragraph_indices: list[int] = Field(default_factory=list[int])
    is_person: bool = False
    pos_pattern: str = "NOUN"
    frequency: int = Field(default=1, ge=0)
    approved: bool | None = Field(default=None, description="None until a teacher decides.")


class McqQuestionRecord(BaseModel):
    """A stored multiple-choice question with its answer key."""

    id: str = Field(default_factory=new_id)
    topic_id: str
    paragraph_index: int = Field(..., ge=0)
    keyword: str = Field(..., min_length=1)
    prompt: str = Field(..., min_length=1)
    correct_answer: str = Field(..., min_length=1)
    distractors: list[str] = Field(default_factory=list[str])
    explanation: str | None = None


class SubjectiveQuestionRecord(BaseModel):
    """An open-ended question with reference sentences for semantic grading."""

    id: str = Field(default_factory=new_id)
    topic_id: str
    keyword: str = Field(..., min_length=1)
    prompt: str = Field(..., min_length=1)
    reference_sentences: list[str] = Field(default_factory=list[str])
    approved: bool = False


class McqAnswerRecord(BaseModel):
    """One graded answer inside a submitted quiz."""

    question_id: str
    selected_answer: str
    correct_answer: str
    is_correct: bool


class QuizSessionRecord(BaseModel):
    """An MCQ quiz handed to one student, and its result once submitted."""

    id: str = Field(default_factory=new_id)
    topic_id: str
    user_id: str
    max_paragraph_index: int = Field(..., ge=0)
    question_ids: list[str] = Field(default_factory=list[str])
    created_at: datetime = Field(default_factory=utc_now)
    submitted_at: datetime | None = None
    correct_count: int | None = None
    answers: list[McqAnswerRecord] = Field(default_factory=list[McqAnswerRecord])


def progress_id(user_id: str, topic_id: str) -> str:
    """Return the id of a user's reading-progress record for one topic."""
    return f"{user_id}:{topic_id}"


class ReadingProgressRecord(BaseModel):
    """`reflective.reading_progress` row: chapters a student finished in one topic."""

    id: str
    topic_id: str
    user_id: str
    chapters_completed: list[int] = Field(default_factory=list[int])
    updated_at: datetime = Field(default_factory=utc_now)
