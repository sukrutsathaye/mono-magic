"""Redis/Valkey implementation of ``BaseDistributedLock`` (``DistributedLock``)."""

from __future__ import annotations

from datetime import UTC, datetime
from uuid import uuid4

from py_data_access_interfaces import (
    BaseDistributedLock,
    DataAccessError,
    ErrorCode,
    LockLease,
    Result,
    err,
    ok,
)

from .client import AsyncRedisClient
from .errors import map_redis_error

_RENEW_LOCK_SCRIPT = """
local current = redis.call("get", KEYS[1])
if not current then
  return -1
end
if current == ARGV[1] then
  return redis.call("pexpire", KEYS[1], tonumber(ARGV[2]))
end
return 0
""".strip()

_RELEASE_LOCK_SCRIPT = """
local current = redis.call("get", KEYS[1])
if not current then
  return -1
end
if current == ARGV[1] then
  return redis.call("del", KEYS[1])
end
return 0
""".strip()


class RedisDistributedLock(BaseDistributedLock):
    """Contract-first async Redis/Valkey distributed lock with Lua fencing tokens."""

    def __init__(
        self,
        client: AsyncRedisClient,
        *,
        key_prefix: str = "mm:lock:",
        provider_name: str = "redis",
    ) -> None:
        self._client = client
        self._key_prefix = key_prefix
        self._provider_name = provider_name

    def _lock_key(self, resource_key: str) -> str:
        return f"{self._key_prefix}{resource_key}"

    async def acquire(
        self,
        resource_key: str,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Acquire the lock on ``resource_key`` if nobody holds it.

        Uses ``SET NX PX`` with a random fencing token.

        Args:
            resource_key: Resource to lock, without the namespace prefix.
            ttl_ms: Lease length in milliseconds; must be positive.

        Returns:
            ``Ok`` with the new ``LockLease``; ``Err`` with ``CONFLICT`` when the lock is
            held, ``VALIDATION`` for bad arguments, or a mapped Redis error.
        """
        if not resource_key.strip() or ttl_ms <= 0:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="resource_key must be non-empty and ttl_ms must be positive",
                    provider=self._provider_name,
                )
            )
        token = str(uuid4())
        acquired_at = datetime.now(UTC)
        try:
            acquired = await self._client.set(
                self._lock_key(resource_key),
                token,
                px=ttl_ms,
                nx=True,
            )
            if not acquired:
                return err(
                    DataAccessError(
                        code=ErrorCode.CONFLICT,
                        message=f'Distributed lock already held for "{resource_key}"',
                        retryable=True,
                        provider=self._provider_name,
                    )
                )
            return ok(
                LockLease(
                    resource_key=resource_key,
                    token=token,
                    ttl_ms=ttl_ms,
                    acquired_at=acquired_at,
                )
            )
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to acquire lock "{resource_key}"', provider=self._provider_name
                )
            )

    async def renew(
        self,
        lease: LockLease,
        ttl_ms: int,
    ) -> Result[LockLease, DataAccessError]:
        """Extend a lease the caller still holds.

        Args:
            lease: Lease returned by ``acquire``.
            ttl_ms: New lease length in milliseconds; must be positive.

        Returns:
            ``Ok`` with the renewed lease; ``Err`` with ``NOT_FOUND`` when the lock has
            expired, ``FORBIDDEN`` when another holder owns it, or ``VALIDATION``.
        """
        if ttl_ms <= 0:
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="ttl_ms must be positive",
                    provider=self._provider_name,
                )
            )
        try:
            code = int(
                await self._client.eval(
                    _RENEW_LOCK_SCRIPT,
                    1,
                    self._lock_key(lease.resource_key),
                    lease.token,
                    str(ttl_ms),
                )
            )
            if code == -1:
                return err(
                    DataAccessError(
                        code=ErrorCode.NOT_FOUND,
                        message=f'No active lock found for "{lease.resource_key}"',
                        provider=self._provider_name,
                    )
                )
            if code == 0:
                return err(
                    DataAccessError(
                        code=ErrorCode.FORBIDDEN,
                        message=f'Fencing token mismatch for lock "{lease.resource_key}"',
                        provider=self._provider_name,
                    )
                )
            return ok(lease.model_copy(update={"ttl_ms": ttl_ms}))
        except Exception as exc:
            return err(
                map_redis_error(
                    exc,
                    f'Failed to renew lock "{lease.resource_key}"',
                    provider=self._provider_name,
                )
            )

    async def release(self, lease: LockLease) -> Result[None, DataAccessError]:
        """Release a lease atomically, only if its fencing token still matches.

        Args:
            lease: Lease returned by ``acquire`` or ``renew``.

        Returns:
            ``Ok(None)``; ``Err`` with ``NOT_FOUND`` when no lock is active, or
            ``FORBIDDEN`` on a fencing token mismatch.
        """
        try:
            code = int(
                await self._client.eval(
                    _RELEASE_LOCK_SCRIPT,
                    1,
                    self._lock_key(lease.resource_key),
                    lease.token,
                )
            )
            if code == -1:
                return err(
                    DataAccessError(
                        code=ErrorCode.NOT_FOUND,
                        message=f'No active lock found for "{lease.resource_key}"',
                        provider=self._provider_name,
                    )
                )
            if code == 0:
                return err(
                    DataAccessError(
                        code=ErrorCode.FORBIDDEN,
                        message=f'Fencing token mismatch for lock "{lease.resource_key}"',
                        provider=self._provider_name,
                    )
                )
            return ok(None)
        except Exception as exc:
            return err(
                map_redis_error(
                    exc,
                    f'Failed to release lock "{lease.resource_key}"',
                    provider=self._provider_name,
                )
            )

    async def is_locked(self, resource_key: str) -> Result[bool, DataAccessError]:
        """Report whether anyone currently holds the lock on ``resource_key``.

        Args:
            resource_key: Resource to check, without the namespace prefix.

        Returns:
            ``Ok`` with ``True`` when locked; ``Err`` with ``VALIDATION`` for an empty key.
        """
        if not resource_key.strip():
            return err(
                DataAccessError(
                    code=ErrorCode.VALIDATION,
                    message="resource_key must not be empty",
                    provider=self._provider_name,
                )
            )
        try:
            exists = await self._client.exists(self._lock_key(resource_key))
            return ok(exists > 0)
        except Exception as exc:
            return err(
                map_redis_error(
                    exc, f'Failed to check lock "{resource_key}"', provider=self._provider_name
                )
            )
