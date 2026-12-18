"""Async Redis/Valkey NestJS-style module wrapping ``py-data-access-redis``."""

from __future__ import annotations

from py_data_access_interfaces import CacheProvider, DistributedLock, is_ok
from py_data_access_redis import (
    AsyncRedisClient,
    InMemoryAsyncRedisClient,
    RedisCacheProvider,
    RedisDistributedLock,
)

from .core import HEALTH_REGISTRY_TOKEN, NestContainer, NestModule, ProviderToken

REDIS_CLIENT_TOKEN: ProviderToken[AsyncRedisClient] = ProviderToken("NEST_REDIS_CLIENT")
CACHE_PROVIDER_TOKEN: ProviderToken[CacheProvider] = ProviderToken("NEST_CACHE_PROVIDER")
DISTRIBUTED_LOCK_TOKEN: ProviderToken[DistributedLock] = ProviderToken("NEST_DISTRIBUTED_LOCK")


class RedisModule:
    """NestJS-style DI module exposing ``py-data-access-redis`` cache and lock providers."""

    @staticmethod
    def for_root(
        *,
        client: AsyncRedisClient | None = None,
        key_prefix: str = "nest:cache:",
        lock_key_prefix: str = "nest:lock:",
    ) -> NestModule:
        """Create a :class:`NestModule` wiring Redis client, cache, and distributed lock."""
        resolved_client: AsyncRedisClient = client or InMemoryAsyncRedisClient()
        cache = RedisCacheProvider(client=resolved_client, key_prefix=key_prefix)
        lock = RedisDistributedLock(client=resolved_client, key_prefix=lock_key_prefix)

        async def _on_startup(container: NestContainer) -> None:
            if container.has(HEALTH_REGISTRY_TOKEN):
                registry = container.resolve(HEALTH_REGISTRY_TOKEN)

                async def _ping_redis() -> bool:
                    res = await cache.set("__health__", "ok", ttl_seconds=5)
                    return is_ok(res)

                registry.register("redis", _ping_redis)

        return NestModule(
            name="RedisModule",
            providers={
                REDIS_CLIENT_TOKEN: resolved_client,
                CACHE_PROVIDER_TOKEN: cache,
                DISTRIBUTED_LOCK_TOKEN: lock,
            },
            on_startup=_on_startup,
        )


__all__ = [
    "CACHE_PROVIDER_TOKEN",
    "DISTRIBUTED_LOCK_TOKEN",
    "REDIS_CLIENT_TOKEN",
    "RedisModule",
]
