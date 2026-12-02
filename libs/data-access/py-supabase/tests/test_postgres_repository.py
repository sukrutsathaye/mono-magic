"""Integration tests for ``PostgresJsonRepository`` against a real Postgres.

Run with ``MM_TEST_DATABASE_URL=postgresql://...``; skipped without it so the unit
``test`` target stays offline. CI runs them via ``test-integration``.
"""

from __future__ import annotations

import os
import uuid
from collections.abc import AsyncIterator
from typing import Any

import asyncpg  # pyright: ignore[reportMissingTypeStubs]
import pytest
from py_data_access_interfaces import (
    DataAccessError,
    DataRepository,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    QuerySpec,
    Result,
    SortDirection,
    SortSpec,
    is_err,
    is_ok,
)
from py_data_access_interfaces.testing import assert_repository_contract
from py_data_access_supabase import PostgresJsonRepository, document_table_ddl
from pydantic import BaseModel, Field

DATABASE_URL = os.environ.get("MM_TEST_DATABASE_URL")

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(DATABASE_URL is None, reason="MM_TEST_DATABASE_URL not set"),
]


class Note(BaseModel):
    id: str
    title: str
    rank: int = 0
    tags: list[str] = Field(default_factory=list)
    topic_id: str | None = None


@pytest.fixture
async def pool() -> AsyncIterator[Any]:
    created: Any = await asyncpg.create_pool(DATABASE_URL, min_size=1, max_size=4)  # pyright: ignore[reportUnknownMemberType]
    assert created is not None
    try:
        yield created
    finally:
        await created.close()


@pytest.fixture
async def repo(pool: Any) -> AsyncIterator[PostgresJsonRepository[Note, str]]:
    table = f"notes_{uuid.uuid4().hex[:12]}"
    await pool.execute(document_table_ddl(table))
    try:
        yield PostgresJsonRepository[Note, str](Note, table_name=table, pool=pool)
    finally:
        await pool.execute(f'DROP TABLE IF EXISTS public."{table}"')


async def test_passes_repository_contract(repo: PostgresJsonRepository[Note, str]) -> None:
    await assert_repository_contract(
        repo,
        make_entity=lambda i: Note(id=f"n{i}", title=f"Note {i}", rank=i),
        get_id=lambda note: note.id,
        make_patch=lambda _note: {"title": "Patched"},
        missing_id="missing",
        verify_patched=lambda note: note.title == "Patched",
    )


async def _seed(repo: PostgresJsonRepository[Note, str]) -> None:
    notes = [
        Note(id="a", title="Black hole basics", rank=3, tags=["physics"], topic_id="t1"),
        Note(id="b", title="Event horizon", rank=1, tags=["physics", "gr"], topic_id="t1"),
        Note(id="c", title="Saturn rings", rank=2, tags=["astronomy"], topic_id="t2"),
        Note(id="d", title="Untagged", rank=5, topic_id=None),
    ]
    for note in notes:
        assert is_ok(await repo.create(note))


async def _ids(repo: PostgresJsonRepository[Note, str], query: QuerySpec) -> list[str]:
    result = await repo.find_many(query)
    assert is_ok(result)
    return [item.id for item in result.value.items]


async def test_filters_run_in_sql(repo: PostgresJsonRepository[Note, str]) -> None:
    await _seed(repo)
    eq = FilterSpec(field="topic_id", operator=FilterOperator.EQ, value="t1")
    assert await _ids(repo, QuerySpec(filters=[eq])) == ["a", "b"]
    neq = FilterSpec(field="topic_id", operator=FilterOperator.NEQ, value="t1")
    assert await _ids(repo, QuerySpec(filters=[neq])) == ["c", "d"]
    in_ = FilterSpec(field="id", operator=FilterOperator.IN, value=["a", "c", "zz"])
    assert await _ids(repo, QuerySpec(filters=[in_])) == ["a", "c"]
    gt = FilterSpec(field="rank", operator=FilterOperator.GT, value=2)
    assert await _ids(repo, QuerySpec(filters=[gt])) == ["a", "d"]
    lte = FilterSpec(field="rank", operator=FilterOperator.LTE, value=2)
    assert await _ids(repo, QuerySpec(filters=[lte])) == ["b", "c"]
    text = FilterSpec(field="title", operator=FilterOperator.CONTAINS, value="HOLE")
    assert await _ids(repo, QuerySpec(filters=[text])) == ["a"]
    tag = FilterSpec(field="tags", operator=FilterOperator.CONTAINS, value="gr")
    assert await _ids(repo, QuerySpec(filters=[tag])) == ["b"]
    missing_field = FilterSpec(field="nope", operator=FilterOperator.EQ, value=1)
    assert await _ids(repo, QuerySpec(filters=[missing_field])) == []


async def test_field_names_cannot_inject_sql(repo: PostgresJsonRepository[Note, str]) -> None:
    await _seed(repo)
    evil = FilterSpec(field="id'); DROP TABLE x; --", operator=FilterOperator.EQ, value="a")
    assert await _ids(repo, QuerySpec(filters=[evil])) == []


async def test_sorts_and_paginates(repo: PostgresJsonRepository[Note, str]) -> None:
    await _seed(repo)
    by_rank = SortSpec(field="rank", direction=SortDirection.DESC)
    assert await _ids(repo, QuerySpec(sorts=[by_rank])) == ["d", "a", "c", "b"]
    by_topic = SortSpec(field="topic_id", direction=SortDirection.ASC)
    assert await _ids(repo, QuerySpec(sorts=[by_topic])) == ["a", "b", "c", "d"]
    page = await repo.find_many(QuerySpec(sorts=[by_rank], limit=3, offset=3))
    assert is_ok(page)
    assert [n.id for n in page.value.items] == ["b"]
    assert page.value.total == 4
    assert page.value.has_more is False


async def test_update_rejects_invalid_patch(repo: PostgresJsonRepository[Note, str]) -> None:
    await _seed(repo)
    result = await repo.update("a", {"rank": "not-a-number"})
    assert is_err(result)
    assert result.error.code == ErrorCode.VALIDATION


async def test_transaction_rolls_back_on_exception(
    repo: PostgresJsonRepository[Note, str],
) -> None:
    async def failing(tx_repo: DataRepository[Note, str]) -> Result[None, DataAccessError]:
        await tx_repo.create(Note(id="x", title="temp"))
        raise RuntimeError("boom")

    result = await repo.transaction(failing)
    assert is_err(result)
    assert result.error.code == ErrorCode.INTERNAL
    found = await repo.find_by_id("x")
    assert is_ok(found)
    assert found.value is None


async def test_missing_table_is_an_internal_error(pool: Any) -> None:
    table_repo = PostgresJsonRepository[Note, str](Note, table_name="never_created", pool=pool)
    result = await table_repo.find_by_id("a")
    assert is_err(result)
    assert result.error.code == ErrorCode.INTERNAL
    assert result.error.provider == "postgres"
