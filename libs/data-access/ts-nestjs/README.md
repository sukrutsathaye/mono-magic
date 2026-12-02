# `@mono-magic/data-access-ts-nestjs`

> **Domain**: `libs/data-access` (`scope:data-access`, `type:data-access`, `lang:ts`, `provider:nestjs`)  
> **Interfaces**: `@mono-magic/data-access-ts-interfaces` (`IAuthProvider`, `IDataRepository`, `ICacheProvider`, `IDistributedLock`, `IRealtimeProvider`)

Contract-first modular **NestJS** data-access wrapper silo following official NestJS DI idioms (`ConfigurableModuleBuilder`, `DynamicModule`, `forRoot` / `forRootAsync`, `CanActivate` Guards, Passport strategies, Prisma/TypeORM repositories, Redis/Valkey caching/locking, GraphQL, OpenAPI/Swagger + Scalar, BullMQ queues, WebSocket gateways, and gRPC/Kafka/NATS microservices).

---

## Subpath Exports

| Subpath | Key Exports | Description |
| --- | --- | --- |
| `@mono-magic/data-access-ts-nestjs/core` | `ConfigurableModuleBuilder`, `NestConfigModule`, `NestConfigService`, `HealthCheckService`, `InMemoryTelemetryTracer`, `mapNestError` | NestJS DI helpers, typed env config, readiness/liveness health indicators, and OpenTelemetry span tracing. |
| `@mono-magic/data-access-ts-nestjs/auth` | `NestAuthModule`, `NestAuthProvider`, `NestJwtAuthGuard`, `PassportStrategyRegistry`, `signHs256Jwt`, `verifyHs256Jwt` | HS256 JWT/OIDC auth provider implementing `IAuthProvider` & `ISocialAuthProvider`, plus RBAC Bearer guards. |
| `@mono-magic/data-access-ts-nestjs/prisma` | `NestPrismaModule`, `NestPrismaRepository`, `InMemoryPrismaDelegate` | Prisma/TypeORM PostgreSQL repository adapter implementing `IDataRepository<T, ID>` with `QuerySpec` and transactional rollback. |
| `@mono-magic/data-access-ts-nestjs/redis` | `NestRedisModule`, `NEST_REDIS_CLIENT`, `NEST_CACHE_PROVIDER`, `NEST_DISTRIBUTED_LOCK` | NestJS DI wrapper over `@mono-magic/data-access-ts-redis` (`RedisCacheProvider` & `RedisDistributedLock`). |
| `@mono-magic/data-access-ts-nestjs/graphql` | `NestGraphQLModule`, `GraphQLResolverRegistry`, `NEST_GRAPHQL_OPTIONS`, `NEST_GRAPHQL_RESOLVERS` | Code-first `@nestjs/graphql` dynamic module and resolver registry. |
| `@mono-magic/data-access-ts-nestjs/swagger` | `NestSwaggerModule`, `OpenApiDocumentBuilder`, `createScalarReferenceHtml`, `NEST_OPENAPI_DOCUMENT` | Fluent OpenAPI 3.1 document builder and Scalar API Reference HTML renderer. |
| `@mono-magic/data-access-ts-nestjs/queues` | `NestQueuesModule`, `InMemoryBullQueue`, `getQueueToken` | BullMQ-compatible queue registration with retry attempts and dead-letter tracking. |
| `@mono-magic/data-access-ts-nestjs/ws` | `NestWebSocketsModule`, `NestWebSocketGateway`, `NEST_WS_GATEWAY` | WebSocket Gateway implementing `IRealtimeProvider` with channel pub/sub and presence tracking. |
| `@mono-magic/data-access-ts-nestjs/microservices` | `NestMicroservicesModule`, `InMemoryMicroserviceClient`, `getMicroserviceClientToken` | `ClientsModule`-style transport registration (`GRPC`, `KAFKA`, `NATS`, `REDIS`, `TCP`) with `send()` and `emit()`. |

---

## Usage Example

```ts
import { NestAuthModule } from '@mono-magic/data-access-ts-nestjs/auth';
import { NestConfigModule } from '@mono-magic/data-access-ts-nestjs/core';
import { NestGraphQLModule } from '@mono-magic/data-access-ts-nestjs/graphql';
import { NestMicroservicesModule } from '@mono-magic/data-access-ts-nestjs/microservices';
import { NestQueuesModule } from '@mono-magic/data-access-ts-nestjs/queues';
import { NestRedisModule } from '@mono-magic/data-access-ts-nestjs/redis';
import { NestSwaggerModule, OpenApiDocumentBuilder } from '@mono-magic/data-access-ts-nestjs/swagger';
import { NestWebSocketsModule } from '@mono-magic/data-access-ts-nestjs/ws';

export const appModules = [
  NestConfigModule.forRoot({ defaults: { PORT: '3000' } }),
  NestAuthModule.forRoot({ jwtSecret: process.env.JWT_SECRET ?? 'dev-secret' }),
  NestRedisModule.forRoot({ keyPrefix: 'api:cache:', lockKeyPrefix: 'api:lock:' }),
  NestGraphQLModule.forRoot({ autoSchemaFile: true }),
  NestSwaggerModule.forRoot({
    document: new OpenApiDocumentBuilder().setTitle('API').addBearerAuth().build(),
  }),
  NestQueuesModule.registerQueue('notifications'),
  NestWebSocketsModule.forRoot({ namespace: '/realtime' }),
  NestMicroservicesModule.register([
    { name: 'TELEMETRY', transport: 'GRPC', options: { url: '0.0.0.0:50051' } },
  ]),
];
```

---

## Verification

```bash
pnpm nx run-many -t lint typecheck test -p data-access-ts-nestjs
```
