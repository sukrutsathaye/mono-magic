# `py-data-access-nest` (`libs/data-access/py-nest`)

> **Domain**: `libs/data-access` (`scope:data-access`, `type:data-access`, `lang:py`, `provider:nest`)  
> **Interfaces**: `py-data-access-interfaces` (`AuthProvider`, `SocialAuthProvider`, `DataRepository`, `CacheProvider`, `DistributedLock`)

NestJS-inspired modular Python framework silo over **FastAPI** + **`lifespan` DI singletons**, offering clean internal submodules and `uv` optional extras (`py-data-access-nest[fastapi,swagger,graphql,redis,auth,db,otel]`).

---

## Submodules

| Submodule | Key Exports | Description |
| --- | --- | --- |
| `py_data_access_nest.core` | `NestContainer`, `NestModule`, `ProviderToken`, `create_nest_app`, `inject`, `ConfigModule`, `NestConfigService`, `HealthCheckRegistry`, `map_nest_error` | Application-scoped DI container managed by FastAPI `lifespan`, typed config, `/health/live` & `/health/ready`, and canonical error normalization. |
| `py_data_access_nest.swagger` | `SwaggerModule`, `OpenApiConfig`, `create_scalar_reference_html` | Automatic OpenAPI Bearer auth metadata plus `/docs/scalar` Scalar API Reference viewer. |
| `py_data_access_nest.graphql` | `GraphQLModule`, `GraphQLResolverRegistry`, `GraphQLRequest`, `GraphQLResponse` | Strawberry-compatible modular query/mutation registry, SDL generator, and `/graphql` FastAPI router. |
| `py_data_access_nest.redis` | `RedisModule`, `REDIS_CLIENT_TOKEN`, `CACHE_PROVIDER_TOKEN`, `DISTRIBUTED_LOCK_TOKEN` | FastAPI DI wrapper over `py-data-access-redis` (`RedisCacheProvider`, `RedisDistributedLock`) with automatic readiness health indicator. |
| `py_data_access_nest.auth` | `AuthModule`, `NestAuthProvider`, `require_jwt_auth`, `sign_hs256_jwt`, `verify_hs256_jwt` | HS256 JWT & OAuth provider implementing `BaseSocialAuthProvider` plus FastAPI RBAC Bearer guard. |
| `py_data_access_nest.db` | `DatabaseModule`, `SqlModelRepository`, `SqlSessionAdapter`, `InMemorySqlSessionAdapter` | SQLModel-compatible async repository implementing `BaseDataRepository` with `QuerySpec` filtering, sorting, pagination, and transactional rollback. |
| `py_data_access_nest.otel` | `OtelModule`, `InMemoryTelemetryTracer`, `OtelRequestMiddleware`, `TelemetrySpan` | Structured OpenTelemetry-compatible span tracing and FastAPI middleware injecting `X-Trace-Id`. |

---

## Optional `uv` Extras

```toml
dependencies = [
  "py-data-access-nest[fastapi,swagger,graphql,redis,auth,db,otel]",
]
```

---

## Usage Example

```python
from py_data_access_nest import (
    AuthModule,
    ConfigModule,
    GraphQLModule,
    OpenApiConfig,
    OtelModule,
    RedisModule,
    SwaggerModule,
    create_nest_app,
)

app = create_nest_app(
    [
        ConfigModule.for_root(defaults={"APP_ENV": "production"}),
        SwaggerModule.for_root(OpenApiConfig(title="Mono-Magic API", version="1.0.0")),
        GraphQLModule.for_root(),
        RedisModule.for_root(key_prefix="api:cache:", lock_key_prefix="api:lock:"),
        AuthModule.for_root(jwt_secret="replace-with-env-secret"),
        OtelModule.for_root(service_name="api-gateway-py"),
    ]
)
```

---

## Verification

```bash
pnpm nx run-many -t lint typecheck test -p py-data-access-nest
```

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-data-access-nest` | Pytest (`pytest --cov`) | **pending** | **pending** | **pending** | **pending** | `>= 80%` | Pending |
<!-- COVERAGE_TABLE_END -->
