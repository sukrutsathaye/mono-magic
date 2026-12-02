"""camelCase JSON models matching the TypeScript client in ``ts-reflective-api``.

Every response model serializes by alias, so Python code uses snake_case while the
wire format stays camelCase.
"""

from __future__ import annotations

from datetime import datetime

from py_data_access_interfaces.reflective import IngestionStatus, SourceKind
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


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
    total: int | None = None
    next_cursor: str | None = None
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
