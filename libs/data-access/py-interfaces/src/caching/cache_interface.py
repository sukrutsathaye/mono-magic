"""Vendor-agnostic caching and distributed locking DTOs and Protocols."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any, Protocol, runtime_checkable

from pydantic import BaseModel, ConfigDict, Field

from ..common import DataAccessError, Result


class CacheEntry(BaseModel):
    """Serialized cache entry mirroring ``monomagic.cache.v1.CacheEntry``."""

    model_config = ConfigDict(frozen=True)

    key: str = Field(..., min_length=1, description="Namespaced cache key.")
    value: str = Field(..., description="UTF-8 JSON or opaque string payload.")
    ttl_seconds: int = Field(
        default=0,
        ge=0,
        description="Time-to-live in seconds (0 indicates no expiration).",
    )
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(UTC),
        description="UTC creation timestamp.",
    )


class LockLease(BaseModel):
    """Distributed lock lease mirroring ``monomagic.cache.v1.LockLease``."""

    model_config = ConfigDict(frozen=True)

    resource_key: str = Field(..., min_length=1, description="Resource lock key.")
    token: str = Field(..., min_length=1, description="Unique fencing token for the holder.")
    ttl_ms: int = Field(..., gt=0, description="Lease expiration duration in milliseconds.")
    acquired_at: datetime = Field(
        default_factory=lambda: datetime.now(UTC),
        description="UTC acquisition timestamp.",
    )


class CacheStats(BaseModel):
    """Point-in-time cache telemetry snapshot mirroring ``monomagic.cache.v1.CacheStats``."""

    model_config = ConfigDict(frozen=True)

    hits: int = Field(default=0, ge=0, description="Total cache hit count.")
    misses: int = Field(default=0, ge=0, description="Total cache miss count.")
    key_count: int = Field(default=0, ge=0, description="Current approximate key count.")


@runtime_checkable
class CacheProvider(Protocol):
    """Structural capability contract for key-value cache providers (e.g., Redis/Valkey)."""

    async def get(self, key: str) -> Result[Any | None, DataAccessError]:
        """Retrieve the cached value for ``key``, or ``None`` on a cache miss."""
        ...

    async def set(
        self,
        key: str,
        value: Any,
        *,
        ttl_seconds: int = 0,
    ) -> Result[CacheEntry, DataAccessError]:
        """Store ``value`` under ``key`` with an optional TTL in seconds."""
        ...

    async def delete(self, key: str) -> Result[bool, DataAccessError]:
        """Delete ``key`` from the cache, returning ``True`` if removed."""
        ...

    async def exists(self, key: str) -> Result[bool, DataAccessError]:
        """Return ``True`` if ``key`` exists and has not expired."""
        ...

    async def get_entry(self, key: str) -> Result[CacheEntry | None, DataAccessError]:
        """Retrieve raw serialized ``CacheEntry`` metadata for ``key``, or ``None``."""
        ...

    async def get_stats(self) -> Result[CacheStats, DataAccessError]:
        """Return a point-in-time ``CacheStats`` telemetry snapshot."""
        ...

    async def clear(self) -> Result[None, DataAccessError]:
        """Clear all keys within this cache provider's namespace."""
        ...


@runtime_checkable
class DistributedLock(Protocol):
    """Structural capability contract for distributed mutual-exclusion locks."""

    async def acquire(
        self,
        resource_key: str,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Acquire an exclusive lock on ``resource_key`` for ``ttl_ms`` milliseconds."""
        ...

    async def renew(
        self,
        lease: LockLease,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Extend an active lock lease if the fencing token matches the current holder."""
        ...

    async def release(self, lease: LockLease) -> Result[None, DataAccessError]:
        """Release an active lock lease if the fencing token matches the current holder."""
        ...

    async def is_locked(self, resource_key: str) -> Result[bool, DataAccessError]:
        """Return ``True`` if ``resource_key`` is currently held by an unexpired lease."""
        ...
