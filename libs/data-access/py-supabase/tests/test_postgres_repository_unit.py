"""Offline unit tests for ``PostgresJsonRepository`` SQL building and error mapping."""

from __future__ import annotations

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Any

import asyncpg  # pyright: ignore[reportMissingTypeStubs]
import pytest
from py_data_access_interfaces import (
    DataAccessError,
    DataRepository,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    Result,
    err,
    is_err,
    is_ok,
    ok,
)
from py_data_access_supabase import PostgresJsonRepository, build_where_clause, document_table_ddl
from pydantic import BaseModel


class Item(BaseModel):
    id: str
    name: str


class _Tx:
    def __init__(self, log: list[str]) -> None:
        self._log = log

    async def start(self) -> None:
        self._log.append("start")

    async def commit(self) -> None:
        self._log.append("commit")

    async def rollback(self) -> None:
        self._log.append("rollback")

    async def __aenter__(self) -> _Tx:
        return self

    async def __aexit__(self, *exc: object) -> None:
        return None


class FakeConnection:
    """Records SQL; returns canned values or raises a configured exception."""

    def __init__(self, *, fetchval: Any = None, rows: list[Any] | None = None) -> None:
        self.sql: list[str] = []
        self.tx_log: list[str] = []
        self.fetchval_result = fetchval
        self.rows = rows or []
        self.raise_on: Exception | None = None

    def _record(self, query: str) -> None:
        self.sql.append(query)
        if self.raise_on is not None:
            raise self.raise_on

    async def execute(self, query: str, *args: Any) -> str:
        self._record(query)
        return "OK"

    async def fetch(self, query: str, *args: Any) -> list[Any]:
        self._record(query)
        return self.rows

    async def fetchrow(self, query: str, *args: Any) -> Any:
        self._record(query)
        return None

    async def fetchval(self, query: str, *args: Any) -> Any:
        self._record(query)
        return self.fetchval_result

    def transaction(self) -> _Tx:
        return _Tx(self.tx_log)


class FakePool:
    def __init__(self, conn: FakeConnection) -> None:
        self.conn = conn

    def acquire(self) -> Any:
        @asynccontextmanager
        async def _cm() -> AsyncGenerator[FakeConnection]:
            yield self.conn

        return _cm()


def _repo(conn: FakeConnection) -> PostgresJsonRepository[Item, str]:
    return PostgresJsonRepository[Item, str](Item, table_name="items", pool=FakePool(conn))


def test_ddl_quotes_identifiers_and_enables_rls() -> None:
    ddl = document_table_ddl("topics", schema="reflective")
    assert 'CREATE TABLE IF NOT EXISTS "reflective"."topics"' in ddl
    assert "ENABLE ROW LEVEL SECURITY" in ddl
    with pytest.raises(ValueError, match="identifier"):
        document_table_ddl("Topics; DROP")


def test_requires_a_pool() -> None:
    with pytest.raises(ValueError, match="pool"):
        PostgresJsonRepository[Item, str](Item, table_name="items")


def test_where_clause_binds_field_names_as_parameters() -> None:
    where, params = build_where_clause(
        [
            FilterSpec(field="topic_id", operator=FilterOperator.EQ, value="t1"),
            FilterSpec(field="rank", operator=FilterOperator.GTE, value=2),
            FilterSpec(field="id", operator=FilterOperator.IN, value=["a", "b"]),
            FilterSpec(field="name", operator=FilterOperator.CONTAINS, value="x"),
            FilterSpec(field="id", operator=FilterOperator.IN, value="not-a-list"),
        ],
        first_param=1,
    )
    assert where.startswith(" WHERE ")
    assert "topic_id" not in where
    assert params[0] == "topic_id"
    assert params[1] == '"t1"'
    assert params[5] == ['"a"', '"b"']
    assert params[-1] == []
    assert build_where_clause([], first_param=1) == ("", [])


async def test_find_by_id_and_missing() -> None:
    conn = FakeConnection(fetchval='{"id": "a", "name": "A"}')
    found = await _repo(conn).find_by_id("a")
    assert is_ok(found)
    assert found.value == Item(id="a", name="A")
    conn.fetchval_result = None
    missing = await _repo(conn).find_by_id("zz")
    assert is_ok(missing)
    assert missing.value is None


async def test_find_many_reports_pagination() -> None:
    conn = FakeConnection(fetchval=3, rows=[{"data": '{"id": "a", "name": "A"}'}])
    from py_data_access_interfaces import QuerySpec

    page = await _repo(conn).find_many(QuerySpec(limit=1))
    assert is_ok(page)
    assert page.value.total == 3
    assert page.value.has_more is True
    assert page.value.next_cursor == "1"


@pytest.mark.parametrize(
    ("exc", "code", "retryable"),
    [
        (OSError("refused"), ErrorCode.UNAVAILABLE, True),
        (TimeoutError(), ErrorCode.TIMEOUT, True),
        (RuntimeError("boom"), ErrorCode.INTERNAL, False),
    ],
)
async def test_errors_are_classified(exc: Exception, code: ErrorCode, retryable: bool) -> None:
    conn = FakeConnection()
    conn.raise_on = exc
    repo = _repo(conn)
    for result in (
        await repo.find_by_id("a"),
        await repo.find_many(),
        await repo.create(Item(id="a", name="A")),
        await repo.update("a", {"name": "B"}),
        await repo.delete("a"),
    ):
        assert is_err(result)
        assert result.error.code == code
        assert result.error.retryable is retryable


async def test_create_conflict_and_missing_rows() -> None:
    conn = FakeConnection()
    conn.raise_on = asyncpg.exceptions.UniqueViolationError("dup")
    created = await _repo(conn).create(Item(id="a", name="A"))
    assert is_err(created)
    assert created.error.code == ErrorCode.CONFLICT

    empty = FakeConnection(fetchval=None)
    updated = await _repo(empty).update("a", {"name": "B"})
    assert is_err(updated)
    assert updated.error.code == ErrorCode.NOT_FOUND
    deleted = await _repo(empty).delete("a")
    assert is_err(deleted)
    assert deleted.error.code == ErrorCode.NOT_FOUND


async def test_update_merges_and_keeps_id() -> None:
    conn = FakeConnection(fetchval='{"id": "a", "name": "A"}')
    result = await _repo(conn).update("a", {"name": "B", "id": "hijack"})
    assert is_ok(result)
    assert result.value == Item(id="a", name="B")
    assert any(q.startswith('UPDATE "public"."items"') for q in conn.sql)


async def test_transaction_commits_and_rolls_back() -> None:
    conn = FakeConnection(fetchval="a")
    repo = _repo(conn)

    async def good(tx: DataRepository[Item, str]) -> Result[str, DataAccessError]:
        assert is_ok(await tx.delete("a"))
        return ok("done")

    async def bad(tx: DataRepository[Item, str]) -> Result[str, DataAccessError]:
        del tx
        return err(DataAccessError(code=ErrorCode.VALIDATION, message="nope"))

    async def explode(tx: DataRepository[Item, str]) -> Result[str, DataAccessError]:
        del tx
        raise RuntimeError("boom")

    assert is_ok(await repo.transaction(good))
    assert is_err(await repo.transaction(bad))
    exploded = await repo.transaction(explode)
    assert is_err(exploded)
    assert exploded.error.code == ErrorCode.INTERNAL
    assert conn.tx_log == ["start", "commit", "start", "rollback", "start", "rollback"]


async def test_transaction_reports_unavailable_pool() -> None:
    class BrokenPool:
        def acquire(self) -> Any:
            raise OSError("pool closed")

    repo = PostgresJsonRepository[Item, str](Item, table_name="items", pool=BrokenPool())

    async def noop(tx: DataRepository[Item, str]) -> Result[None, DataAccessError]:
        del tx
        return ok(None)

    result = await repo.transaction(noop)
    assert is_err(result)
    assert result.error.code == ErrorCode.UNAVAILABLE
