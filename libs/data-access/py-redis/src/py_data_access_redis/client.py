"""Async Redis/Valkey structural client protocol and in-memory test emulator."""

from __future__ import annotations

import fnmatch
import time
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Protocol, runtime_checkable


@runtime_checkable
class AsyncRedisClient(Protocol):
    """Minimal structural async Redis/Valkey client compatible with ``redis.asyncio``."""

    async def get(self, key: str) -> str | bytes | None:
        """Fetch raw value at ``key``, or ``None`` if absent/expired."""
        ...

    async def set(
        self,
        key: str,
        value: str,
        *,
        ex: int | None = None,
        px: int | None = None,
        nx: bool = False,
    ) -> bool | str | None:
        """Store ``value`` at ``key`` with optional ``ex``/``px``/``nx`` flags."""
        ...

    async def delete(self, *keys: str) -> int:
        """Delete one or more keys and return count of removed keys."""
        ...

    async def exists(self, key: str) -> int:
        """Return ``1`` if ``key`` exists and has not expired, else ``0``."""
        ...

    async def pttl(self, key: str) -> int:
        """Return remaining TTL in ms, ``-1`` for no expiry, or ``-2`` if missing."""
        ...

    async def keys(self, pattern: str) -> list[str]:
        """Return all unexpired keys matching glob ``pattern``."""
        ...

    async def eval(
        self,
        script: str,
        numkeys: int,
        *keys_and_args: str,
    ) -> Any:
        """Execute an atomic Lua script against ``keys_and_args``."""
        ...


@dataclass
class _MemoryRecord:
    value: str
    expires_at: float | None


class InMemoryAsyncRedisClient:
    """Deterministic in-memory ``AsyncRedisClient`` emulator for hermetic testing."""

    def __init__(self, clock: Callable[[], float] | None = None) -> None:
        self._store: dict[str, _MemoryRecord] = {}
        self._clock = clock or time.monotonic

    def _get_active(self, key: str) -> _MemoryRecord | None:
        record = self._store.get(key)
        if record is None:
            return None
        if record.expires_at is not None and self._clock() >= record.expires_at:
            self._store.pop(key, None)
            return None
        return record

    async def get(self, key: str) -> str | None:
        """Return the value at ``key``, or ``None`` when absent or expired."""
        record = self._get_active(key)
        return record.value if record is not None else None

    async def set(
        self,
        key: str,
        value: str,
        *,
        ex: int | None = None,
        px: int | None = None,
        nx: bool = False,
    ) -> bool | None:
        """Store ``value`` at ``key``, honouring the ``ex``/``px``/``nx`` flags.

        Returns:
            ``True`` when stored, or ``None`` when ``nx`` is set and the key exists.
        """
        if nx and self._get_active(key) is not None:
            return None
        expires_at: float | None = None
        if px is not None and px > 0:
            expires_at = self._clock() + (px / 1000.0)
        elif ex is not None and ex > 0:
            expires_at = self._clock() + float(ex)
        self._store[key] = _MemoryRecord(value=value, expires_at=expires_at)
        return True

    async def delete(self, *keys: str) -> int:
        """Delete each of ``keys`` and return how many existed."""
        removed = 0
        for key in keys:
            if self._get_active(key) is not None:
                self._store.pop(key, None)
                removed += 1
        return removed

    async def exists(self, key: str) -> int:
        """Return ``1`` when ``key`` exists and has not expired, else ``0``."""
        return 1 if self._get_active(key) is not None else 0

    async def pttl(self, key: str) -> int:
        """Return remaining TTL in ms, ``-1`` for no expiry, or ``-2`` if missing."""
        record = self._get_active(key)
        if record is None:
            return -2
        if record.expires_at is None:
            return -1
        return max(0, int((record.expires_at - self._clock()) * 1000))

    async def keys(self, pattern: str) -> list[str]:
        """Return all unexpired keys matching the glob ``pattern``."""
        matched: list[str] = []
        for key in list(self._store.keys()):
            if self._get_active(key) is not None and fnmatch.fnmatch(key, pattern):
                matched.append(key)
        return matched

    async def eval(
        self,
        script: str,
        numkeys: int,
        *keys_and_args: str,
    ) -> int:
        """Emulate the lock renew and release Lua scripts.

        Only scripts containing ``pexpire`` (renew) or ``del`` (release) are supported.

        Returns:
            ``1`` on success, ``0`` when the token does not match, ``-1`` when the key
            is missing.

        Raises:
            ValueError: For an unsupported script, missing key/token arguments, or a
                non-positive renew TTL.
        """
        if numkeys < 1 or len(keys_and_args) < numkeys + 1:
            raise ValueError("INVALID: Lua script requires at least one key and token")
        key = keys_and_args[0]
        token = keys_and_args[numkeys]
        active = self._get_active(key)

        if "pexpire" in script:
            if active is None:
                return -1
            if active.value != token:
                return 0
            ttl_ms = int(keys_and_args[numkeys + 1])
            if ttl_ms <= 0:
                raise ValueError("INVALID: ttl_ms must be positive")
            active.expires_at = self._clock() + (ttl_ms / 1000.0)
            return 1

        if "del" in script:
            if active is None:
                return -1
            if active.value != token:
                return 0
            self._store.pop(key, None)
            return 1

        raise ValueError("INVALID: Unsupported Lua script in InMemoryAsyncRedisClient")
