"""Abstract base classes for Python caching and distributed lock providers."""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from ..common import DataAccessError, Result
from .cache_interface import CacheEntry, CacheStats, LockLease


class BaseCacheProvider(ABC):
    """Abstract base class for ``CacheProvider`` implementations."""

    @abstractmethod
    async def get(self, key: str) -> Result[Any | None, DataAccessError]:
        """Retrieve the cached value for ``key``, or ``None`` on a cache miss."""

    @abstractmethod
    async def set(
        self,
        key: str,
        value: Any,
        *,
        ttl_seconds: int = 0,
    ) -> Result[CacheEntry, DataAccessError]:
        """Store ``value`` under ``key`` with an optional TTL in seconds."""

    @abstractmethod
    async def delete(self, key: str) -> Result[bool, DataAccessError]:
        """Delete ``key`` from the cache, returning ``True`` if removed."""

    @abstractmethod
    async def exists(self, key: str) -> Result[bool, DataAccessError]:
        """Return ``True`` if ``key`` exists and has not expired."""

    @abstractmethod
    async def get_entry(self, key: str) -> Result[CacheEntry | None, DataAccessError]:
        """Retrieve raw serialized ``CacheEntry`` metadata for ``key``, or ``None``."""

    @abstractmethod
    async def get_stats(self) -> Result[CacheStats, DataAccessError]:
        """Return a point-in-time ``CacheStats`` telemetry snapshot."""

    @abstractmethod
    async def clear(self) -> Result[None, DataAccessError]:
        """Clear all keys within this cache provider's namespace."""


class BaseDistributedLock(ABC):
    """Abstract base class for ``DistributedLock`` implementations."""

    @abstractmethod
    async def acquire(
        self,
        resource_key: str,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Acquire an exclusive lock on ``resource_key`` for ``ttl_ms`` milliseconds."""

    @abstractmethod
    async def renew(
        self,
        lease: LockLease,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Extend an active lock lease if the fencing token matches the current holder."""

    @abstractmethod
    async def release(self, lease: LockLease) -> Result[None, DataAccessError]:
        """Release an active lock lease if the fencing token matches the current holder."""

    @abstractmethod
    async def is_locked(self, resource_key: str) -> Result[bool, DataAccessError]:
        """Return ``True`` if ``resource_key`` is currently held by an unexpired lease."""
