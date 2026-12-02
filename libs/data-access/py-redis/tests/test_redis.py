"""Contract compliance and edge-case unit tests for ``py-data-access-redis``."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

import pytest
from py_data_access_interfaces import ErrorCode, LockLease, is_err, is_ok
from py_data_access_interfaces.testing import (
    assert_cache_contract,
    assert_distributed_lock_contract,
)
from py_data_access_redis import (
    InMemoryAsyncRedisClient,
    RedisCacheProvider,
    RedisDistributedLock,
    map_redis_error,
)


@pytest.mark.asyncio
async def test_redis_cache_satisfies_contract() -> None:
    await assert_cache_contract(lambda: RedisCacheProvider(InMemoryAsyncRedisClient()))


@pytest.mark.asyncio
async def test_redis_lock_satisfies_contract() -> None:
    await assert_distributed_lock_contract(lambda: RedisDistributedLock(InMemoryAsyncRedisClient()))


@pytest.mark.asyncio
async def test_ttl_expiration_and_namespace_isolation() -> None:
    now = [1000.0]
    client = InMemoryAsyncRedisClient(clock=lambda: now[0])
    cache_a = RedisCacheProvider(client, key_prefix="appA:")
    cache_b = RedisCacheProvider(client, key_prefix="appB:", default_ttl_seconds=10)

    assert is_ok(await cache_a.set("greeting", "hello", ttl_seconds=5))
    assert is_ok(await cache_b.set("greeting", "world"))

    res_a = await cache_a.get("greeting")
    res_b = await cache_b.get("greeting")
    assert is_ok(res_a) and res_a.value == "hello"
    assert is_ok(res_b) and res_b.value == "world"
    assert await client.pttl("appA:greeting") == 5000
    assert await client.pttl("appA:missing") == -2

    now[0] += 6.0
    expired_a = await cache_a.get("greeting")
    still_b = await cache_b.get("greeting")
    assert is_ok(expired_a) and expired_a.value is None
    assert is_ok(still_b) and still_b.value == "world"


@pytest.mark.asyncio
async def test_validation_and_lock_ttl_expiration() -> None:
    now = [2000.0]
    client = InMemoryAsyncRedisClient(clock=lambda: now[0])
    cache = RedisCacheProvider(client)
    lock = RedisDistributedLock(client, key_prefix="locks:")

    neg = await cache.set("k", "v", ttl_seconds=-1)
    assert is_err(neg) and neg.error.code == ErrorCode.VALIDATION

    for res in (
        await cache.get(" "),
        await cache.delete(" "),
        await cache.exists(" "),
        await cache.get_entry(" "),
    ):
        assert is_err(res) and res.error.code == ErrorCode.VALIDATION

    first = await lock.acquire("job:42", 1000)
    assert is_ok(first)
    now[0] += 1.5
    is_held = await lock.is_locked("job:42")
    assert is_ok(is_held) and is_held.value is False

    renew_expired = await lock.renew(first.value, 1000)
    assert is_err(renew_expired) and renew_expired.error.code == ErrorCode.NOT_FOUND

    second = await lock.acquire("job:42", 1000)
    assert is_ok(second) and second.value.token != first.value.token


class _BrokenRedisClient:
    async def get(self, key: str) -> str | bytes | None:
        raise ConnectionError("Connection refused")

    async def set(
        self,
        key: str,
        value: str,
        *,
        ex: int | None = None,
        px: int | None = None,
        nx: bool = False,
    ) -> bool | str | None:
        raise TimeoutError("ETIMEDOUT")

    async def delete(self, *keys: str) -> int:
        raise RuntimeError("NOAUTH Authentication required")

    async def exists(self, key: str) -> int:
        raise RuntimeError("CLUSTERDOWN")

    async def pttl(self, key: str) -> int:
        raise ConnectionError("Connection refused")

    async def keys(self, pattern: str) -> list[str]:
        raise ConnectionError("Connection refused")

    async def eval(self, script: str, numkeys: int, *keys_and_args: str) -> Any:
        raise PermissionError("NOPERM user has no permissions")


@pytest.mark.asyncio
async def test_error_mapping_and_provider_failure_paths() -> None:
    assert map_redis_error(TimeoutError("ETIMEDOUT"), "op").code == ErrorCode.TIMEOUT
    assert map_redis_error(ConnectionError("Connection refused"), "op").code == (
        ErrorCode.UNAVAILABLE
    )
    assert map_redis_error(RuntimeError("NOAUTH"), "op").code == ErrorCode.UNAUTHORIZED
    assert map_redis_error(RuntimeError("NOPERM"), "op").code == ErrorCode.FORBIDDEN
    assert map_redis_error(ValueError("WRONGTYPE"), "op").code == ErrorCode.VALIDATION
    assert map_redis_error(RuntimeError("boom"), "op").code == ErrorCode.INTERNAL

    broken = _BrokenRedisClient()
    cache = RedisCacheProvider(broken)
    lock = RedisDistributedLock(broken)

    g = await cache.get("x")
    assert is_err(g) and g.error.code == ErrorCode.UNAVAILABLE
    s = await cache.set("x", 1)
    assert is_err(s) and s.error.code == ErrorCode.TIMEOUT
    d = await cache.delete("x")
    assert is_err(d) and d.error.code == ErrorCode.UNAUTHORIZED
    ex = await cache.exists("x")
    assert is_err(ex) and ex.error.code == ErrorCode.UNAVAILABLE
    st = await cache.get_stats()
    assert is_err(st) and st.error.code == ErrorCode.UNAVAILABLE
    cl = await cache.clear()
    assert is_err(cl) and cl.error.code == ErrorCode.UNAVAILABLE

    sample_lease = LockLease(
        resource_key="r",
        token="tok",
        ttl_ms=1000,
        acquired_at=datetime.now(UTC),
    )
    acq = await lock.acquire("r", 1000)
    assert is_err(acq) and acq.error.code == ErrorCode.TIMEOUT
    rn = await lock.renew(sample_lease, 1000)
    assert is_err(rn) and rn.error.code == ErrorCode.FORBIDDEN
    rl = await lock.release(sample_lease)
    assert is_err(rl) and rl.error.code == ErrorCode.FORBIDDEN
    il = await lock.is_locked("r")
    assert is_err(il) and il.error.code == ErrorCode.UNAVAILABLE
