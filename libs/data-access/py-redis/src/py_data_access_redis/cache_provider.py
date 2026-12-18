"""Redis/Valkey implementation of ``BaseCacheProvider`` (``CacheProvider``)."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from typing import Any

from py_data_access_interfaces import (
    BaseCacheProvider,
    CacheEntry,
    CacheStats,
    DataAccessError,
    ErrorCode,
    Result,
    err,
    ok,
)

from .client import AsyncRedisClient
from .errors import map_redis_error


class RedisCacheProvider(BaseCacheProvider):
    """Contract-first async Redis/Valkey key-value cache provider."""

    def __init__(
        self,
        client: AsyncRedisClient,
        *,
        key_prefix: str = "mm:cache:",
        default_ttl_seconds: int = 0,
        provider_name: str = "redis",
    ) -> None:
        self._client = client
        self._key_prefix = key_prefix
        self._default_ttl_seconds = default_ttl_seconds
        self._provider_name = provider_name
        self._hits = 0
        self._misses = 0

    def _namespaced_key(self, key: str) -> str:
        return f"{self._key_prefix}{key}"

    def _validate_key(self, key: str) -> DataAccessError | None:
        if not key.strip():
            return DataAccessError(
                code=ErrorCode.VALIDATION,
                message="Cache key must not be empty",
                provider=self._provider_name,
            )
        return None

    @staticmethod
    def _decode_raw(raw: str | bytes) -> str:
        return raw.decode("utf-8") if isinstance(raw, bytes) else raw

    async def get(self, key: str) -> Result[Any | None, DataAccessError]:
        """Return the cached value for ``key``, or ``None`` when absent or expired.

        Counts a hit or a miss for ``get_stats``.

        Args:
            key: Cache key, without the namespace prefix.

        Returns:
            ``Ok`` with the decoded value or ``None``; ``Err`` with ``VALIDATION`` for an
            empty key, or a mapped Redis error.
        """
        validation_err = self._validate_key(key)
        if validation_err is not None:
            return err(validation_err)
        try:
            raw = await self._client.get(self._namespaced_key(key))
            if raw is None:
                self._misses += 1
                return ok(None)
            envelope = json.loads(self._decode_raw(raw))
            self._hits += 1
            return ok(json.loads(envelope["value"]))
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to get cache key "{key}"', provider=self._provider_name
                )
            )

    async def set(
        self,
        key: str,
        value: Any,
        *,
        ttl_seconds: int = 0,
    ) -> Result[CacheEntry, DataAccessError]:
        """Store ``value`` under ``key`` as a JSON envelope.

        Args:
            key: Cache key, without the namespace prefix.
            value: JSON-serialisable value to store.
            ttl_seconds: Expiry in seconds; ``0`` uses the provider's default TTL, and a
                default of ``0`` means no expiry.

        Returns:
            ``Ok`` with the stored ``CacheEntry``; ``Err`` with ``VALIDATION`` for an empty
            key or a negative TTL, or a mapped Redis error.
        """
        validation_err = self._validate_key(key)
        if validation_err is not None:
            return err(validation_err)

        effective_ttl = ttl_seconds if ttl_seconds != 0 else self._default_ttl_seconds
        if effective_ttl < 0:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="ttl_seconds must be non-negative",
                    provider=self._provider_name,
                )
            )

        serialized = json.dumps(value)
        created_at = datetime.now(UTC)
        envelope = {
            "value": serialized,
            "ttl_seconds": effective_ttl,
            "created_at": created_at.isoformat(),
        }
        try:
            await self._client.set(
                self._namespaced_key(key),
                json.dumps(envelope),
                ex=effective_ttl if effective_ttl > 0 else None,
            )
            return ok(
                CacheEntry(
                    key=key,
                    value=serialized,
                    ttl_seconds=effective_ttl,
                    created_at=created_at,
                )
            )
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to set cache key "{key}"', provider=self._provider_name
                )
            )

    async def delete(self, key: str) -> Result[bool, DataAccessError]:
        """Delete ``key``.

        Args:
            key: Cache key, without the namespace prefix.

        Returns:
            ``Ok(True)`` when a key was removed, ``Ok(False)`` when it did not exist.
        """
        validation_err = self._validate_key(key)
        if validation_err is not None:
            return err(validation_err)
        try:
            removed = await self._client.delete(self._namespaced_key(key))
            return ok(removed > 0)
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to delete cache key "{key}"', provider=self._provider_name
                )
            )

    async def exists(self, key: str) -> Result[bool, DataAccessError]:
        """Report whether ``key`` holds an unexpired value.

        Args:
            key: Cache key, without the namespace prefix.

        Returns:
            ``Ok`` with ``True`` when present, otherwise ``False``.
        """
        validation_err = self._validate_key(key)
        if validation_err is not None:
            return err(validation_err)
        try:
            count = await self._client.exists(self._namespaced_key(key))
            return ok(count > 0)
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to check cache key "{key}"', provider=self._provider_name
                )
            )

    async def get_entry(self, key: str) -> Result[CacheEntry | None, DataAccessError]:
        """Return the full ``CacheEntry`` (value, TTL, creation time) for ``key``.

        Unlike ``get``, this does not count towards hit/miss statistics.

        Args:
            key: Cache key, without the namespace prefix.

        Returns:
            ``Ok`` with the entry, or ``Ok(None)`` when absent or expired.
        """
        validation_err = self._validate_key(key)
        if validation_err is not None:
            return err(validation_err)
        try:
            raw = await self._client.get(self._namespaced_key(key))
            if raw is None:
                return ok(None)
            envelope = json.loads(self._decode_raw(raw))
            return ok(
                CacheEntry(
                    key=key,
                    value=str(envelope["value"]),
                    ttl_seconds=int(envelope["ttl_seconds"]),
                    created_at=datetime.fromisoformat(str(envelope["created_at"])),
                )
            )
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to fetch cache entry "{key}"', provider=self._provider_name
                )
            )

    async def get_stats(self) -> Result[CacheStats, DataAccessError]:
        """Return hit/miss counters and the number of keys in this namespace.

        Returns:
            ``Ok`` with ``CacheStats``, or a mapped Redis error.
        """
        try:
            matched = await self._client.keys(f"{self._key_prefix}*")
            return ok(
                CacheStats(
                    hits=self._hits,
                    misses=self._misses,
                    key_count=len(matched),
                )
            )
        except Exception as exc:
            return err(
                map_redis_error(exc, "Failed to read cache stats", provider=self._provider_name)
            )

    async def clear(self) -> Result[None, DataAccessError]:
        """Delete every key under this provider's ``key_prefix``.

        Returns:
            ``Ok(None)``, or a mapped Redis error.
        """
        try:
            matched = await self._client.keys(f"{self._key_prefix}*")
            if matched:
                await self._client.delete(*matched)
            return ok(None)
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, "Failed to clear cache namespace", provider=self._provider_name
                )
            )
