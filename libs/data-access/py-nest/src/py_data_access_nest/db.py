"""SQLModel-compatible async repository adapter and DatabaseModule for ``py-nest``."""

from __future__ import annotations

import copy
from collections.abc import Awaitable, Callable, Mapping
from typing import Any, Protocol, cast, runtime_checkable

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
    is_err,
    ok,
)
from pydantic import BaseModel

from .core import NestModule, ProviderToken, map_nest_error


@runtime_checkable
class SqlSessionAdapter[TEntity, TId](Protocol):
    """Minimal async storage protocol compatible with SQLModel / SQLAlchemy sessions."""

    async def get(self, entity_id: TId) -> TEntity | None:
        """Fetch an entity by primary key."""
        ...

    async def list_all(self) -> list[TEntity]:
        """Return all stored entities in the table/collection."""
        ...

    async def insert(self, entity_id: TId, entity: TEntity) -> TEntity:
        """Insert a new entity row."""
        ...

    async def save(self, entity_id: TId, entity: TEntity) -> TEntity:
        """Persist an updated entity row."""
        ...

    async def remove(self, entity_id: TId) -> bool:
        """Delete an entity row by primary key, returning ``True`` if deleted."""
        ...

    async def snapshot(self) -> dict[TId, TEntity]:
        """Capture an atomic state snapshot for transactional rollback."""
        ...

    async def restore(self, state: dict[TId, TEntity]) -> None:
        """Restore a previously captured state snapshot on transaction rollback."""
        ...


class InMemorySqlSessionAdapter[TEntity, TId]:
    """Deterministic in-memory :class:`SqlSessionAdapter` for unit and contract tests."""

    def __init__(self) -> None:
        self._rows: dict[TId, TEntity] = {}

    async def get(self, entity_id: TId) -> TEntity | None:
        """Fetch a defensive copy of the row by ``entity_id``."""
        item = self._rows.get(entity_id)
        return copy.deepcopy(item) if item is not None else None

    async def list_all(self) -> list[TEntity]:
        """Return defensive copies of all rows."""
        return [copy.deepcopy(v) for v in self._rows.values()]

    async def insert(self, entity_id: TId, entity: TEntity) -> TEntity:
        """Insert a row and return a defensive copy."""
        stored = copy.deepcopy(entity)
        self._rows[entity_id] = stored
        return copy.deepcopy(stored)

    async def save(self, entity_id: TId, entity: TEntity) -> TEntity:
        """Overwrite a row and return a defensive copy."""
        stored = copy.deepcopy(entity)
        self._rows[entity_id] = stored
        return copy.deepcopy(stored)

    async def remove(self, entity_id: TId) -> bool:
        """Remove a row by primary key."""
        return self._rows.pop(entity_id, None) is not None

    async def snapshot(self) -> dict[TId, TEntity]:
        """Deep-copy current rows for rollback protection."""
        return copy.deepcopy(self._rows)

    async def restore(self, state: dict[TId, TEntity]) -> None:
        """Restore rows from a prior snapshot."""
        self._rows = copy.deepcopy(state)


def _get_field(entity: Any, field: str) -> Any:
    if isinstance(entity, Mapping):
        return cast(Mapping[str, Any], entity).get(field)
    return getattr(entity, field, None)


def _apply_patch[TEntity](entity: TEntity, patch: Mapping[str, Any]) -> TEntity:
    if isinstance(entity, BaseModel):
        return entity.model_copy(update=dict(patch))
    if isinstance(entity, dict):
        merged: dict[str, Any] = dict(cast(dict[str, Any], entity))
        merged.update(patch)
        return cast(TEntity, merged)
    cloned = copy.deepcopy(entity)
    for k, v in patch.items():
        setattr(cloned, k, v)
    return cloned


def _matches_filter(entity: Any, flt: FilterSpec) -> bool:
    actual = _get_field(entity, flt.field)
    target = flt.value
    op = flt.operator
    if op == FilterOperator.EQ:
        return bool(actual == target)
    if op == FilterOperator.NEQ:
        return bool(actual != target)
    if op == FilterOperator.GT:
        return actual is not None and bool(actual > target)
    if op == FilterOperator.GTE:
        return actual is not None and bool(actual >= target)
    if op == FilterOperator.LT:
        return actual is not None and bool(actual < target)
    if op == FilterOperator.LTE:
        return actual is not None and bool(actual <= target)
    if op == FilterOperator.IN:
        return isinstance(target, (list, tuple, set, frozenset)) and actual in target
    if op == FilterOperator.CONTAINS:
        if isinstance(actual, str) and isinstance(target, str):
            return target.lower() in actual.lower()
        if isinstance(actual, (list, tuple, set)):
            return target in actual
        return False
    return False


class SqlModelRepository[TEntity, TId](BaseDataRepository[TEntity, TId]):
    """SQLModel-compatible repository implementing ``BaseDataRepository`` with ``QuerySpec``."""

    def __init__(
        self,
        *,
        id_getter: Callable[[TEntity], TId],
        session: SqlSessionAdapter[TEntity, TId] | None = None,
    ) -> None:
        self._id_getter = id_getter
        self._session: SqlSessionAdapter[TEntity, TId] = session or InMemorySqlSessionAdapter()

    async def find_by_id(self, entity_id: TId) -> Result[TEntity | None, DataAccessError]:
        """Return ``Ok(entity)`` if found, ``Ok(None)`` if absent."""
        try:
            return ok(await self._session.get(entity_id))
        except Exception as exc:
            return err(map_nest_error(exc, provider="py-nest-db"))

    async def find_many(
        self,
        query: QuerySpec | None = None,
    ) -> Result[PaginatedResult[TEntity], DataAccessError]:
        """Filter, sort, and paginate stored entities according to ``QuerySpec``."""
        try:
            items = await self._session.list_all()
            spec = query or QuerySpec()
            for flt in spec.filters:
                items = [item for item in items if _matches_filter(item, flt)]
            for sort in reversed(spec.sorts):
                reverse = sort.direction == SortDirection.DESC
                sort_field = sort.field
                items.sort(
                    key=lambda item, f=sort_field: (
                        _get_field(item, f) is None,
                        _get_field(item, f),
                    ),
                    reverse=reverse,
                )
            total = len(items)
            offset = spec.offset or 0
            limit = spec.limit
            page_items = items[offset : offset + limit]
            has_more = (offset + len(page_items)) < total
            return ok(
                PaginatedResult[TEntity](
                    items=page_items,
                    total=total,
                    limit=limit,
                    offset=offset,
                    has_more=has_more,
                )
            )
        except Exception as exc:
            return err(map_nest_error(exc, provider="py-nest-db"))

    async def create(self, entity: TEntity) -> Result[TEntity, DataAccessError]:
        """Persist a new entity, returning ``Err(CONFLICT)`` if its primary key exists."""
        try:
            entity_id = self._id_getter(entity)
            if await self._session.get(entity_id) is not None:
                return err(
                    DataAccessError(
                        code=ErrorCode.CONFLICT,
                        message=f"Entity '{entity_id}' already exists.",
                        provider="py-nest-db",
                    )
                )
            created = await self._session.insert(entity_id, entity)
            return ok(created)
        except Exception as exc:
            return err(map_nest_error(exc, provider="py-nest-db"))

    async def update(
        self,
        entity_id: TId,
        patch: Mapping[str, Any],
    ) -> Result[TEntity, DataAccessError]:
        """Apply partial field updates to an existing entity, or return ``Err(NOT_FOUND)``."""
        try:
            existing = await self._session.get(entity_id)
            if existing is None:
                return err(
                    DataAccessError(
                        code=ErrorCode.NOT_FOUND,
                        message=f"Entity '{entity_id}' not found.",
                        provider="py-nest-db",
                    )
                )
            updated = _apply_patch(existing, patch)
            saved = await self._session.save(entity_id, updated)
            return ok(saved)
        except Exception as exc:
            return err(map_nest_error(exc, provider="py-nest-db"))

    async def delete(self, entity_id: TId) -> Result[None, DataAccessError]:
        """Delete an entity by ID, returning ``Err(NOT_FOUND)`` if missing."""
        try:
            deleted = await self._session.remove(entity_id)
            if not deleted:
                return err(
                    DataAccessError(
                        code=ErrorCode.NOT_FOUND,
                        message=f"Entity '{entity_id}' not found.",
                        provider="py-nest-db",
                    )
                )
            return ok(None)
        except Exception as exc:
            return err(map_nest_error(exc, provider="py-nest-db"))

    async def transaction[TOut](
        self,
        fn: Callable[[DataRepository[TEntity, TId]], Awaitable[Result[TOut, DataAccessError]]],
    ) -> Result[TOut, DataAccessError]:
        """Execute ``fn`` atomically, restoring snapshot on ``Err`` or unhandled exception."""
        snap = await self._session.snapshot()
        try:
            result = await fn(self)
        except Exception as exc:
            await self._session.restore(snap)
            return err(map_nest_error(exc, provider="py-nest-db"))
        if is_err(result):
            await self._session.restore(snap)
        return result


class DatabaseModule:
    """NestJS-style module registering one or more :class:`SqlModelRepository` singletons."""

    @staticmethod
    def for_feature(
        repositories: Mapping[ProviderToken[Any], SqlModelRepository[Any, Any]],
    ) -> NestModule:
        """Create a :class:`NestModule` binding repository tokens into ``NestContainer``."""
        return NestModule(
            name="DatabaseModule",
            providers=dict(repositories),
        )


__all__ = [
    "DatabaseModule",
    "InMemorySqlSessionAdapter",
    "SqlModelRepository",
    "SqlSessionAdapter",
]
