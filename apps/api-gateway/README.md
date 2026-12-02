# `api-gateway` (`apps/api-gateway`)

> **Domain**: `apps` (`scope:app`, `type:app`, `lang:ts`)  
> **Data-Access Silo**: `@mono-magic/data-access-ts-nestjs` (`core`, `auth`, `redis`, `graphql`, `swagger`, `ws`, `microservices`)

TypeScript NestJS BFF / API Gateway unifying **REST**, **GraphQL**, **OpenAPI / Scalar**, **WebSocket Realtime**, and **Microservice RPC** endpoints for web and mobile clients.

---

## Endpoints

| Protocol / Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health/live`, `/health/ready` | Liveness and `HealthCheckService` readiness probes. |
| `GET` | `/openapi.json`, `/docs/scalar` | OpenAPI 3.1 schema and Scalar API Reference viewer. |
| `POST` | `/api/v1/auth/signup`, `/api/v1/auth/signin` | HS256 JWT registration and authentication via `NestAuthProvider`. |
| `GET` | `/api/v1/auth/me` | Protected identity endpoint guarded by `NestJwtAuthGuard`. |
| `POST` | `/graphql` | Modular GraphQL query/mutation execution backed by `GraphQLResolverRegistry`. |
| `POST` / `GET` | `/api/v1/ws/publish`, `/api/v1/ws/presence/:channel` | Realtime event publishing and presence queries backed by `NestWebSocketGateway`. |
| `POST` | `/api/v1/telemetry/forward` | Microservice transport forwarding to the `TELEMETRY` gRPC client. |

---

## Verification

```bash
pnpm nx run-many -t lint typecheck test -p api-gateway
```

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `api-gateway` | Vitest (`@vitest/coverage-v8`) | **89.9%** | **90.1%** | **100.0%** | **75.8%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
