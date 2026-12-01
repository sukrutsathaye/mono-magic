# `@mono-magic/data-access-ts-redis`

> **Domain**: `libs/data-access` (`scope:data-access`, `type:data-access`, `lang:ts`, `provider:redis`)  
> **Wire Contracts**: `libs/data-access/proto-contracts/proto/monomagic/cache/v1/cache.proto`  
> **Interfaces**: `@mono-magic/data-access-ts-interfaces` (`ICacheProvider`, `IDistributedLock`)

Contract-first TypeScript **Redis / Valkey** caching and distributed locking provider implementing `ICacheProvider` and `IDistributedLock` with atomic Lua fencing-token verification, a deterministic `InMemoryRedisClient` for hermetic testing, and a local Valkey 8 Docker Compose stack.

---

## Architecture

- **Structural Client Injection (`RedisClientLike`)**: Accepts any Redis/Valkey client (`ioredis`, `node-redis`, or `InMemoryRedisClient`) without coupling consumers to a specific runtime SDK.
- **Caching (`RedisCacheProvider`)**: Namespaced JSON cache entries with optional per-key or default TTLs, telemetry stats (`hits`, `misses`, `keyCount`), and canonical `Result<T, DataAccessError>` error mapping.
- **Distributed Locks (`RedisDistributedLock`)**: Atomic `SET key token PX ttlMs NX` acquisition with UUID fencing tokens and atomic Lua scripts for token-verified `renew()` and `release()`.

---

## Public API

| Export | Kind | Description |
| --- | --- | --- |
| `RedisCacheProvider` | Class | Implements `BaseCacheProvider` / `ICacheProvider` over `RedisClientLike`. |
| `RedisDistributedLock` | Class | Implements `BaseDistributedLock` / `IDistributedLock` with Lua fencing tokens. |
| `InMemoryRedisClient` | Class | Deterministic in-memory `RedisClientLike` emulator with TTL and Lua eval support. |
| `mapRedisError` | Function | Translates Redis/Valkey exceptions into canonical `DataAccessError` envelopes. |
| `RedisClientLike` | Interface | Minimal structural Redis/Valkey command contract. |
| `RedisProviderOptions` | Interface | Shared `keyPrefix`, `defaultTtlSeconds`, and `providerName` configuration. |

---

## Usage Example

```ts
import {
  InMemoryRedisClient,
  RedisCacheProvider,
  RedisDistributedLock,
} from '@mono-magic/data-access-ts-redis';

const client = new InMemoryRedisClient();
const cache = new RedisCacheProvider(client, { keyPrefix: 'app:cache:' });
const lock = new RedisDistributedLock(client, { keyPrefix: 'app:lock:' });

await cache.set('session:42', { role: 'teacher' }, { ttlSeconds: 300 });
const leaseResult = await lock.acquire('order:100', 5000);
if (leaseResult.ok) {
  await lock.release(leaseResult.value);
}
```

---

## Local Valkey / Redis Development

```bash
# Start local Valkey 8 container (port 6379)
pnpm nx emulator-up data-access-ts-redis

# Run lint, typecheck, and Vitest contract compliance tests (>=80% coverage)
pnpm nx run-many -t lint typecheck test -p data-access-ts-redis

# Stop and remove container
pnpm nx emulator-down data-access-ts-redis
```
