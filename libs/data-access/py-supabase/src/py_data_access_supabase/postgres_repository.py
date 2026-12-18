"""Async Postgres JSONB repository implementing the ``DataRepository`` contract.

Each entity type lives in its own table of JSONB documents keyed by a text ``id``.
Filters and sorts run in SQL against the document, so pagination stays correct at
any table size. Works against Supabase Postgres or any Postgres >= 14 via asyncpg.
"""

from __future__ import annotations

import json
import re
from collections.abc import AsyncGenerator, Awaitable, Callable, Mapping
from contextlib import asynccontextmanager
from typing import Any, Protocol, cast

import asyncpg  # pyright: ignore[reportMissingTypeStubs]
from py_data_access_interfaces import (
    BaseDataRepository,
    DataAccessError,
    DataRepository,
    ErrorCode,
    FilterOperator,
    FilterSpec,
    PaginatedResult,
    QuerySpec,
    Result,
    SortDirection,
    err,
    is_ok,
    ok,
)
from pydantic import BaseModel, ValidationError
from pydantic_core import to_jsonable_python

_IDENTIFIER = re.compile(r"^[a-z_][a-z0-9_]{0,62}$")
_PROVIDER = "postgres"


class PgConnection(Protocol):
    """Subset of ``asyncpg.Connection`` used by the repository (eases typing and fakes)."""

    async def execute(self, query: str, *args: Any) -> str:
        """Run a statement and return its command status (for example ``INSERT 0 1``)."""
        ...

    async def fetch(self, query: str, *args: Any) -> list[Any]:
        """Run a query and return every row."""
        ...

    async def fetchrow(self, query: str, *args: Any) -> Any:
        """Run a query and return the first row, or ``None``."""
        ...

    async def fetchval(self, query: str, *args: Any) -> Any:
        """Run a query and return the first column of the first row, or ``None``."""
        ...

    def transaction(self) -> Any:
        """Return an async context manager that wraps statements in a transaction."""
        ...


class PgPool(Protocol):
    """Subset of ``asyncpg.Pool`` used by the repository."""

    def acquire(self) -> Any:
        """Return an async context manager that yields a pooled ``PgConnection``."""
        ...


def _quote_identifier(name: str) -> str:
    if not _IDENTIFIER.fullmatch(name):
        raise ValueError(f"Invalid Postgres identifier: {name!r}")
    return f'"{name}"'


def document_table_ddl(table_name: str, *, schema: str = "public") -> str:
    """Return idempotent DDL for a JSONB document table compatible with the repository.

    Args:
        table_name: Lowercase table identifier.
        schema: Lowercase schema identifier.

    Returns:
        ``CREATE TABLE IF NOT EXISTS`` statement with RLS enabled.
    """
    qualified = f"{_quote_identifier(schema)}.{_quote_identifier(table_name)}"
    return (
        f"CREATE TABLE IF NOT EXISTS {qualified} ("
        "seq bigint GENERATED ALWAYS AS IDENTITY, "
        "id text PRIMARY KEY, "
        "data jsonb NOT NULL, "
        "created_at timestamptz NOT NULL DEFAULT now(), "
        "updated_at timestamptz NOT NULL DEFAULT now()"
        f"); ALTER TABLE {qualified} ENABLE ROW LEVEL SECURITY;"
    )


def _json_param(value: Any) -> str:
    return json.dumps(to_jsonable_python(value))


def build_where_clause(filters: list[FilterSpec], first_param: int) -> tuple[str, list[Any]]:
    """Translate portable filters into a parameterized SQL ``WHERE`` clause.

    Field names travel as bind parameters (``data -> $n``), never as SQL text, so
    caller-supplied field names cannot inject SQL.

    Args:
        filters: Predicates combined with logical AND.
        first_param: Index of the first ``$n`` placeholder to use.

    Returns:
        The clause (empty when there are no filters) and its parameters in order.
    """
    clauses: list[str] = []
    params: list[Any] = []
    n = first_param

    def bind(value: Any) -> str:
        nonlocal n
        params.append(value)
        placeholder = f"${n}"
        n += 1
        return placeholder

    for spec in filters:
        field = bind(spec.field)
        doc = f"(data -> {field}::text)"
        op = spec.operator
        if op == FilterOperator.IN:
            raw: Any = spec.value
            is_collection = isinstance(raw, (list, tuple, set, frozenset))
            values: list[Any] = list(cast(Any, raw)) if is_collection else []
            items = [_json_param(v) for v in values]
            clauses.append(f"{doc} = ANY({bind(items)}::jsonb[])")
        elif op == FilterOperator.CONTAINS:
            as_json = bind(_json_param(spec.value))
            as_text = bind(spec.value if isinstance(spec.value, str) else None)
            clauses.append(
                f"(CASE jsonb_typeof({doc}) "
                f"WHEN 'array' THEN {doc} @> jsonb_build_array({as_json}::jsonb) "
                f"WHEN 'string' THEN {as_text}::text IS NOT NULL "
                f"AND strpos(lower(data ->> {field}::text), lower({as_text}::text)) > 0 "
                "ELSE false END)"
            )
        else:
            sql_op = {
                FilterOperator.EQ: "=",
                FilterOperator.NEQ: "<>",
                FilterOperator.GT: ">",
                FilterOperator.GTE: ">=",
                FilterOperator.LT: "<",
                FilterOperator.LTE: "<=",
            }[op]
            guard = (
                ""
                if op in (FilterOperator.EQ, FilterOperator.NEQ)
                else (f" AND {doc} <> 'null'::jsonb")
            )
            clauses.append(f"({doc} {sql_op} {bind(_json_param(spec.value))}::jsonb{guard})")

    where = f" WHERE {' AND '.join(clauses)}" if clauses else ""
    return where, params


class PostgresJsonRepository[TEntity: BaseModel, TId](BaseDataRepository[TEntity, TId]):
    """``DataRepository`` over one JSONB document table (see :func:`document_table_ddl`).

    Passes ``assert_repository_contract``. Reads and writes go through an asyncpg pool;
    :meth:`transaction` pins one connection so nested calls share it (savepoints).
    """

    def __init__(
        self,
        model_cls: type[TEntity],
        *,
        table_name: str,
        pool: PgPool | None = None,
        schema: str = "public",
        id_field: str = "id",
        id_serializer: Callable[[TId], str] = str,
        _connection: PgConnection | None = None,
    ) -> None:
        """Bind the repository to ``model_cls`` and its table.

        Args:
            model_cls: Pydantic model stored in the table.
            table_name: Lowercase table identifier.
            pool: asyncpg pool (or compatible) used outside transactions.
            schema: Lowercase schema identifier.
            id_field: Model attribute holding the primary key.
            id_serializer: Converts the model's id into the text primary key.
        """
        if pool is None and _connection is None:
            raise ValueError("PostgresJsonRepository needs a pool.")
        self._model_cls = model_cls
        self._table = f"{_quote_identifier(schema)}.{_quote_identifier(table_name)}"
        self._table_name = table_name
        self._schema = schema
        self._pool = pool
        self._conn = _connection
        self._id_field = id_field
        self._id_serializer = id_serializer

    @asynccontextmanager
    async def _connection(self) -> AsyncGenerator[PgConnection]:
        if self._conn is not None:
            yield self._conn
            return
        assert self._pool is not None
        async with self._pool.acquire() as conn:
            yield conn

    def _error(self, code: ErrorCode, action: str, exc: BaseException) -> DataAccessError:
        return DataAccessError(
            code=code,
            message=f"Postgres {action} failed: {exc}",
            provider=_PROVIDER,
            retryable=code in (ErrorCode.UNAVAILABLE, ErrorCode.TIMEOUT),
            cause=type(exc).__name__,
        )

    def _classify(self, exc: BaseException) -> ErrorCode:
        if isinstance(exc, (TimeoutError, asyncpg.exceptions.QueryCanceledError)):
            return ErrorCode.TIMEOUT
        if isinstance(exc, (OSError, asyncpg.exceptions.ConnectionDoesNotExistError)):
            return ErrorCode.UNAVAILABLE
        return ErrorCode.INTERNAL

    def _key(self, entity_id: TId) -> str:
        return self._id_serializer(entity_id)

    async def find_by_id(self, entity_id: TId) -> Result[TEntity | None, DataAccessError]:
        """Return ``Ok(entity)`` if found, ``Ok(None)`` if absent, or ``Err`` on failure."""
        try:
            async with self._connection() as conn:
                raw = await conn.fetchval(
                    f"SELECT data::text FROM {self._table} WHERE id = $1", self._key(entity_id)
                )
            return ok(None if raw is None else self._model_cls.model_validate_json(raw))
        except Exception as exc:
            return err(self._error(self._classify(exc), "find_by_id", exc))

    async def find_many(
        self,
        query: QuerySpec | None = None,
    ) -> Result[PaginatedResult[TEntity], DataAccessError]:
        """Filter, sort and paginate in SQL, returning the page and the total match count."""
        spec = query or QuerySpec()
        try:
            where, where_params = build_where_clause(spec.filters, 1)
            params = list(where_params)
            order_parts: list[str] = []
            n = len(params) + 1
            for sort in spec.sorts:
                direction = "DESC" if sort.direction == SortDirection.DESC else "ASC"
                order_parts.append(f"NULLIF(data -> ${n}::text, 'null'::jsonb) {direction}")
                params.append(sort.field)
                n += 1
            order_parts.append("seq ASC")
            async with self._connection() as conn:
                total = int(
                    await conn.fetchval(f"SELECT count(*) FROM {self._table}{where}", *where_params)
                )
                rows = await conn.fetch(
                    f"SELECT data::text AS data FROM {self._table}{where} "
                    f"ORDER BY {', '.join(order_parts)} LIMIT ${n} OFFSET ${n + 1}",
                    *params,
                    spec.limit,
                    spec.offset,
                )
            items = [self._model_cls.model_validate_json(row["data"]) for row in rows]
            has_more = spec.offset + len(items) < total
            return ok(
                PaginatedResult[TEntity](
                    items=items,
                    total=total,
                    limit=spec.limit,
                    offset=spec.offset,
                    has_more=has_more,
                    next_cursor=str(spec.offset + len(items)) if has_more else None,
                )
            )
        except Exception as exc:
            return err(self._error(self._classify(exc), "find_many", exc))

    async def create(self, entity: TEntity) -> Result[TEntity, DataAccessError]:
        """Insert a new document, returning ``Err(CONFLICT)`` if its id exists."""
        key = self._id_serializer(getattr(entity, self._id_field))
        try:
            async with self._connection() as conn:
                await conn.execute(
                    f"INSERT INTO {self._table} (id, data) VALUES ($1, $2::jsonb)",
                    key,
                    entity.model_dump_json(),
                )
            return ok(entity)
        except asyncpg.exceptions.UniqueViolationError as exc:
            return err(
                DataAccessError(
                    code=ErrorCode.CONFLICT,
                    message=f"Entity with id {key!r} already exists.",
                    provider=_PROVIDER,
                    cause=type(exc).__name__,
                )
            )
        except Exception as exc:
            return err(self._error(self._classify(exc), "create", exc))

    async def update(
        self,
        entity_id: TId,
        patch: Mapping[str, Any],
    ) -> Result[TEntity, DataAccessError]:
        """Merge ``patch`` into the stored document (row-locked), or ``Err(NOT_FOUND)``."""
        key = self._key(entity_id)
        try:
            async with self._connection() as conn, conn.transaction():
                raw = await conn.fetchval(
                    f"SELECT data::text FROM {self._table} WHERE id = $1 FOR UPDATE", key
                )
                if raw is None:
                    return err(
                        DataAccessError(
                            code=ErrorCode.NOT_FOUND,
                            message=f"Entity {key!r} not found for update.",
                            provider=_PROVIDER,
                        )
                    )
                existing = self._model_cls.model_validate_json(raw)
                merged = existing.model_dump(mode="python")
                merged.update(patch)
                merged[self._id_field] = getattr(existing, self._id_field)
                updated = self._model_cls.model_validate(merged)
                await conn.execute(
                    f"UPDATE {self._table} SET data = $2::jsonb, updated_at = now() WHERE id = $1",
                    key,
                    updated.model_dump_json(),
                )
            return ok(updated)
        except ValidationError as exc:
            return err(self._error(ErrorCode.VALIDATION, "update", exc))
        except Exception as exc:
            return err(self._error(self._classify(exc), "update", exc))

    async def delete(self, entity_id: TId) -> Result[None, DataAccessError]:
        """Delete a document by id, returning ``Err(NOT_FOUND)`` if it is missing."""
        key = self._key(entity_id)
        try:
            async with self._connection() as conn:
                deleted = await conn.fetchval(
                    f"DELETE FROM {self._table} WHERE id = $1 RETURNING id", key
                )
            if deleted is None:
                return err(
                    DataAccessError(
                        code=ErrorCode.NOT_FOUND,
                        message=f"Entity {key!r} not found for delete.",
                        provider=_PROVIDER,
                    )
                )
            return ok(None)
        except Exception as exc:
            return err(self._error(self._classify(exc), "delete", exc))

    def bind(self, connection: PgConnection) -> PostgresJsonRepository[TEntity, TId]:
        """Return a copy of this repository pinned to ``connection`` (for shared transactions)."""
        return PostgresJsonRepository[TEntity, TId](
            self._model_cls,
            table_name=self._table_name,
            schema=self._schema,
            id_field=self._id_field,
            id_serializer=self._id_serializer,
            _connection=connection,
        )

    async def transaction[TOut](
        self,
        fn: Callable[[DataRepository[TEntity, TId]], Awaitable[Result[TOut, DataAccessError]]],
    ) -> Result[TOut, DataAccessError]:
        """Run ``fn`` on one connection; commit on ``Ok``, roll back on ``Err`` or exception."""
        try:
            async with self._connection() as conn:
                tx = conn.transaction()
                await tx.start()
                try:
                    result = await fn(self.bind(conn))
                except Exception as exc:
                    await tx.rollback()
                    return err(self._error(ErrorCode.INTERNAL, "transaction (rolled back)", exc))
                if is_ok(result):
                    await tx.commit()
                else:
                    await tx.rollback()
                return result
        except Exception as exc:
            return err(self._error(self._classify(exc), "transaction", exc))
