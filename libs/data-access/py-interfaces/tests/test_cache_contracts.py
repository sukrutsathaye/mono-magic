"""Unit and compliance tests for Python caching and distributed lock contracts."""

from __future__ import annotations

import json
import time
from datetime import UTC, datetime
from typing import Any

import pytest
from py_data_access_interfaces import (
    BaseCacheProvider,
    BaseDistributedLock,
    CacheEntry,
    CacheStats,
    DataAccessError,
    ErrorCode,
    LockLease,
    Result,
    cache_entry_from_proto,
    cache_entry_to_proto,
    cache_stats_from_proto,
    cache_stats_to_proto,
    err,
    lock_lease_from_proto,
    lock_lease_to_proto,
    ok,
    roundtrip_proto_bytes,
)
from py_data_access_interfaces.testing import (
    assert_cache_contract,
    assert_distributed_lock_contract,
)


class _InMemoryCache(BaseCacheProvider):
    def __init__(self) -> None:
        self._store: dict[str, tuple[CacheEntry, float | None]] = {}
        self._hits = 0
        self._misses = 0

    def _prune(self, key: str) -> tuple[CacheEntry, float | None] | None:
        item = self._store.get(key)
        if item is None:
            return None
        _, expires_at = item
        if expires_at is not None and time.monotonic() >= expires_at:
            self._store.pop(key, None)
            return None
        return item

    async def get(self, key: str) -> Result[Any | None, DataAccessError]:
        item = self._prune(key)
        if item is None:
            self._misses += 1
            return ok(None)
        self._hits += 1
        return ok(json.loads(item[0].value))

    async def set(
        self,
        key: str,
        value: Any,
        *,
        ttl_seconds: int = 0,
    ) -> Result[CacheEntry, DataAccessError]:
        if not key.strip():
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="Cache key must not be empty",
                )
            )
        entry = CacheEntry(
            key=key,
            value=json.dumps(value),
            ttl_seconds=ttl_seconds,
            created_at=datetime.now(UTC),
        )
        expires_at = time.monotonic() + ttl_seconds if ttl_seconds > 0 else None
        self._store[key] = (entry, expires_at)
        return ok(entry)

    async def delete(self, key: str) -> Result[bool, DataAccessError]:
        return ok(self._store.pop(key, None) is not None)

    async def exists(self, key: str) -> Result[bool, DataAccessError]:
        return ok(self._prune(key) is not None)

    async def get_entry(self, key: str) -> Result[CacheEntry | None, DataAccessError]:
        item = self._prune(key)
        return ok(item[0] if item is not None else None)

    async def get_stats(self) -> Result[CacheStats, DataAccessError]:
        for key in list(self._store.keys()):
            self._prune(key)
        return ok(
            CacheStats(
                hits=self._hits,
                misses=self._misses,
                key_count=len(self._store),
            )
        )

    async def clear(self) -> Result[None, DataAccessError]:
        self._store.clear()
        return ok(None)


class _InMemoryLock(BaseDistributedLock):
    def __init__(self) -> None:
        self._locks: dict[str, tuple[LockLease, float]] = {}
        self._seq = 0

    def _active(self, resource_key: str) -> tuple[LockLease, float] | None:
        item = self._locks.get(resource_key)
        if item is None:
            return None
        if time.monotonic() >= item[1]:
            self._locks.pop(resource_key, None)
            return None
        return item

    async def acquire(
        self,
        resource_key: str,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        if not resource_key.strip() or ttl_ms <= 0:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="resource_key must be non-empty and ttl_ms must be positive",
                )
            )
        if self._active(resource_key) is not None:
            return err(
                DataAccessError(
                    code=ErrorCode.CONFLICT,
                    message=f"Lock already held for {resource_key}",
                    retryable=True,
                )
            )
        self._seq += 1
        lease = LockLease(
            resource_key=resource_key,
            token=f"tok-{self._seq}",
            ttl_ms=ttl_ms,
            acquired_at=datetime.now(UTC),
        )
        self._locks[resource_key] = (lease, time.monotonic() + ttl_ms / 1000.0)
        return ok(lease)

    async def renew(
        self,
        lease: LockLease,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        if ttl_ms <= 0:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="ttl_ms must be positive",
                )
            )
        existing = self._active(lease.resource_key)
        if existing is None:
            return err(
                DataAccessError(
                    code=ErrorCode.NOT_FOUND,
                    message=f"No active lock for {lease.resource_key}",
                )
            )
        if existing[0].token != lease.token:
            return err(
                DataAccessError(
                    code=ErrorCode.FORBIDDEN,
                    message="Lock fencing token mismatch",
                )
            )
        renewed = existing[0].model_copy(update={"ttl_ms": ttl_ms})
        self._locks[lease.resource_key] = (renewed, time.monotonic() + ttl_ms / 1000.0)
        return ok(renewed)

    async def release(self, lease: LockLease) -> Result[None, DataAccessError]:
        existing = self._active(lease.resource_key)
        if existing is None:
            return err(
                DataAccessError(
                    code=ErrorCode.NOT_FOUND,
                    message=f"No active lock for {lease.resource_key}",
                )
            )
        if existing[0].token != lease.token:
            return err(
                DataAccessError(
                    code=ErrorCode.FORBIDDEN,
                    message="Lock fencing token mismatch",
                )
            )
        self._locks.pop(lease.resource_key, None)
        return ok(None)

    async def is_locked(self, resource_key: str) -> Result[bool, DataAccessError]:
        return ok(self._active(resource_key) is not None)


@pytest.mark.asyncio
async def test_in_memory_cache_satisfies_contract() -> None:
    await assert_cache_contract(_InMemoryCache)


@pytest.mark.asyncio
async def test_in_memory_lock_satisfies_contract() -> None:
    await assert_distributed_lock_contract(_InMemoryLock)


def test_cache_proto_codecs_roundtrip() -> None:
    now = datetime(2026, 12, 1, 23, 0, 0, tzinfo=UTC)
    entry = CacheEntry(key="session:1", value='{"ok":true}', ttl_seconds=120, created_at=now)
    assert cache_entry_from_proto(roundtrip_proto_bytes(cache_entry_to_proto(entry))) == entry

    lease = LockLease(resource_key="job:1", token="tok-9", ttl_ms=5000, acquired_at=now)
    assert lock_lease_from_proto(roundtrip_proto_bytes(lock_lease_to_proto(lease))) == lease

    stats = CacheStats(hits=10, misses=2, key_count=4)
    assert cache_stats_from_proto(roundtrip_proto_bytes(cache_stats_to_proto(stats))) == stats
