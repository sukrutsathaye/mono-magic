# `py-data-access-redis`

> **Domain**: `libs/data-access` (`scope:data-access`, `type:data-access`, `lang:py`, `provider:redis`)  
> **Wire Contracts**: `libs/data-access/proto-contracts/proto/monomagic/cache/v1/cache.proto`  
> **Interfaces**: `py-data-access-interfaces` (`CacheProvider`, `DistributedLock`)

Contract-first Python `>=3.12` async **Redis / Valkey** caching and distributed locking provider implementing `CacheProvider` and `DistributedLock` with atomic Lua fencing-token verification and a deterministic `InMemoryAsyncRedisClient` emulator.

---

## Architecture

- **Structural Client Injection (`AsyncRedisClient`)**: Accepts any async Redis/Valkey client (`redis.asyncio.Redis`, `valkey.asyncio.Valkey`, or `InMemoryAsyncRedisClient`) without hard-coupling consumers to a specific runtime SDK.
- **Caching (`RedisCacheProvider`)**: Namespaced JSON cache entries with optional TTLs, hit/miss/key-count telemetry, and canonical `Result[T, DataAccessError]` error envelopes.
- **Distributed Locks (`RedisDistributedLock`)**: Atomic `SET NX PX` acquisition with UUID4 fencing tokens and atomic Lua scripts for token-verified `renew()` and `release()`.

---

## Public API

| Export | Kind | Description |
| --- | --- | --- |
| `RedisCacheProvider` | Class | Implements `BaseCacheProvider` / `CacheProvider` over `AsyncRedisClient`. |
| `RedisDistributedLock` | Class | Implements `BaseDistributedLock` / `DistributedLock` with Lua fencing tokens. |
| `InMemoryAsyncRedisClient` | Class | Deterministic in-memory `AsyncRedisClient` emulator with TTL and Lua eval support. |
| `AsyncRedisClient` | Protocol | Minimal structural async Redis/Valkey client protocol. |
| `map_redis_error` | Function | Translates Redis/Valkey exceptions into canonical `DataAccessError` envelopes. |

---

## Usage Example

```python
from py_data_access_redis import (
    InMemoryAsyncRedisClient,
    RedisCacheProvider,
    RedisDistributedLock,
)

client = InMemoryAsyncRedisClient()
cache = RedisCacheProvider(client, key_prefix="app:cache:")
lock = RedisDistributedLock(client, key_prefix="app:lock:")

await cache.set("session:42", {"role": "teacher"}, ttl_seconds=300)
lease_res = await lock.acquire("order:100", 5000)
if lease_res.is_ok():
    await lock.release(lease_res.value)
```

---

## Local Verification & Valkey Docker Stack

```bash
# Start shared local Valkey 8 container (port 6379)
pnpm nx emulator-up data-access-ts-redis

# Run ruff lint/format, pyright strict, and pytest compliance tests (>=80% coverage)
pnpm nx run-many -t lint typecheck test -p py-data-access-redis
```
