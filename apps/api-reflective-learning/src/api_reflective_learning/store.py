"""Repositories for every stored record, behind the shared ``DataRepository`` contract.

Production uses ``PostgresJsonRepository`` over an ``asyncpg`` pool; unit tests use the
in-memory ``SqliteReflectiveRepository``, which passes the same contract suite.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from py_data_access_interfaces import (
    DataAccessError,
    DataRepository,
    Err,
    FilterOperator,
    FilterSpec,
    QuerySpec,
    Result,
    SortDirection,
    SortSpec,
    ok,
)
from py_data_access_supabase import PgPool, PostgresJsonRepository
from py_reflective_nlp import SqliteReflectiveRepository
from pydantic import BaseModel

from .records import (
    KeywordRecord,
    McqQuestionRecord,
    ParagraphRecord,
    QuizSessionRecord,
    ReadingProgressRecord,
    SubjectiveQuestionRecord,
    TopicRecord,
)

_PAGE = 1000


@dataclass(frozen=True, slots=True)
class ReflectiveStore:
    """One repository per table."""

    topics: DataRepository[TopicRecord, str]
    paragraphs: DataRepository[ParagraphRecord, str]
    keywords: DataRepository[KeywordRecord, str]
    mcq_questions: DataRepository[McqQuestionRecord, str]
    subjective_questions: DataRepository[SubjectiveQuestionRecord, str]
    quiz_sessions: DataRepository[QuizSessionRecord, str]
    reading_progress: DataRepository[ReadingProgressRecord, str]

    async def aclose(self) -> None:
        """Close repositories that hold their own connections (SQLite)."""
        for repo in (
            self.topics,
            self.paragraphs,
            self.keywords,
            self.mcq_questions,
            self.subjective_questions,
            self.quiz_sessions,
            self.reading_progress,
        ):
            close = getattr(repo, "close", None)
            if close is not None:
                await close()


_TABLES: dict[str, type[BaseModel]] = {
    "topics": TopicRecord,
    "paragraphs": ParagraphRecord,
    "keywords": KeywordRecord,
    "mcq_questions": McqQuestionRecord,
    "subjective_questions": SubjectiveQuestionRecord,
    "quiz_sessions": QuizSessionRecord,
    "reading_progress": ReadingProgressRecord,
}


def postgres_store(pool: PgPool, *, schema: str = "reflective") -> ReflectiveStore:
    """Build a store over the Supabase Postgres tables created by the migrations."""
    repos: dict[str, Any] = {
        name: PostgresJsonRepository[Any, str](model, table_name=name, schema=schema, pool=pool)
        for name, model in _TABLES.items()
    }
    return ReflectiveStore(**repos)


def sqlite_store() -> ReflectiveStore:
    """Build an in-memory store (tests and offline demos)."""
    repos: dict[str, Any] = {
        name: SqliteReflectiveRepository[Any, str](model, table_name=name)
        for name, model in _TABLES.items()
    }
    return ReflectiveStore(**repos)


def eq(field: str, value: Any) -> FilterSpec:
    """Shorthand for an equality filter."""
    return FilterSpec(field=field, operator=FilterOperator.EQ, value=value)


async def find_all[TEntity: BaseModel](
    repo: DataRepository[TEntity, str],
    filters: list[FilterSpec],
    *,
    sort_field: str | None = None,
) -> Result[list[TEntity], DataAccessError]:
    """Load every matching record, following pagination until exhausted."""
    sorts = [SortSpec(field=sort_field, direction=SortDirection.ASC)] if sort_field else []
    items: list[TEntity] = []
    offset = 0
    while True:
        page = await repo.find_many(
            QuerySpec(filters=filters, sorts=sorts, limit=_PAGE, offset=offset)
        )
        if isinstance(page, Err):
            return page
        items.extend(page.value.items)
        if not page.value.has_more or not page.value.items:
            return ok(items)
        offset += len(page.value.items)
