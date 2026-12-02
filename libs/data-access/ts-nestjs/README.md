# `@mono-magic/data-access-ts-nestjs`

> **Domain**: `libs/data-access` (`scope:data-access`, `type:data-access`, `lang:ts`, `provider:nestjs`)  
> **Interfaces**: `@mono-magic/data-access-ts-interfaces` (`IAuthProvider`, `IDataRepository`, `ICacheProvider`, `IDistributedLock`, `IRealtimeProvider`)

Contract-first modular **NestJS** data-access wrapper silo following official NestJS DI idioms (`ConfigurableModuleBuilder`, `DynamicModule`, `forRoot` / `forRootAsync`, `CanActivate` Guards, Passport strategies, Prisma/TypeORM repositories, and Redis/Valkey caching/locking).

---

## Subpath Exports

| Subpath | Module / Exports | Description |
| --- | --- | --- |
| `@mono-magic/data-access-ts-nestjs/core` | `ConfigurableModuleBuilder`, `NestConfigModule`, `NestConfigService`, `HealthCheckService`, `InMemoryTelemetryTracer`, `mapNestError` | NestJS DI helpers, typed env config, readiness/liveness health indicators, and OpenTelemetry span tracing. |
| `@mono-magic/data-access-ts-nestjs/auth` | `NestAuthModule`, `NestAuthProvider`, `NestJwtAuthGuard`, `PassportStrategyRegistry`, `signHs256Jwt`, `verifyHs256Jwt` | HS256 JWT/OIDC auth provider implementing `IAuthProvider` & `ISocialAuthProvider`, plus RBAC Bearer guards. |
| `@mono-magic/data-access-ts-nestjs/prisma` | `NestPrismaModule`, `NestPrismaRepository`, `InMemoryPrismaDelegate` | Prisma/TypeORM PostgreSQL repository adapter implementing `IDataRepository<T, ID>` with `QuerySpec` and transactional rollback. |
| `@mono-magic/data-access-ts-nestjs/redis` | `NestRedisModule`, `NEST_REDIS_CLIENT`, `NEST_CACHE_PROVIDER`, `NEST_DISTRIBUTED_LOCK` | NestJS DI wrapper over `@mono-magic/data-access-ts-redis` (`RedisCacheProvider` & `RedisDistributedLock`). |

---

## Usage Example

```ts
import { NestAuthModule } from '@mono-magic/data-access-ts-nestjs/auth';
import { NestConfigModule } from '@mono-magic/data-access-ts-nestjs/core';
import { NestRedisModule } from '@mono-magic/data-access-ts-nestjs/redis';

export const appModules = [
  NestConfigModule.forRoot({ defaults: { PORT: '3000' } }),
  NestAuthModule.forRoot({ jwtSecret: process.env.JWT_SECRET ?? 'dev-secret' }),
  NestRedisModule.forRoot({ keyPrefix: 'api:cache:', lockKeyPrefix: 'api:lock:' }),
];
```

---

## Verification

```bash
pnpm nx run-many -t lint typecheck test -p data-access-ts-nestjs
```
