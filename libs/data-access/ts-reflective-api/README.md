# `@mono-magic/data-access-ts-reflective-api` (`libs/data-access/ts-reflective-api`)

> Typed TypeScript REST + Server-Sent Events (SSE) client implementing `IReflectiveLearningService` from `@mono-magic/data-access-ts-interfaces`, used by the Reflective Learning front ends to talk to the Reflective Learning FastAPI service (planned as `apps/api-reflective-learning`, #87).

- **npm Package**: `@mono-magic/data-access-ts-reflective-api` (private workspace package, ESM)
- **Nx Project**: `data-access-ts-reflective-api`
- **Tags**: `scope:data-access`, `type:data-access`, `lang:ts`, `provider:reflective-api`
- **Workspace Dependencies**: `@mono-magic/data-access-ts-interfaces`, `@mono-magic/utils-ts-core`
- **Domain Boundary**: Transport adapter only. Must never import `libs/ui/*` or `libs/features/*`, and holds no domain logic beyond input validation: DTOs and the service contract live in `ts-interfaces` (mirrored from `proto-contracts`). HTTP and SSE are injected, so the package works in browsers, React Native and Node.

## Features

- **Contract-First Compliance**: Implements `IReflectiveLearningService` (`BaseReflectiveLearningService`) and passes `runReflectiveLearningServiceContractTests`.
- **Resilient Transport**: Integrates `Result<T, DataAccessError>` and `retryWithBackoff` from `@mono-magic/utils-ts-core` for automatic exponential backoff on transient failures (`RATE_LIMITED`, `TIMEOUT`, `UNAVAILABLE`).
- **Injectable HTTP & SSE Transports**: Accepts custom `fetchFn` and `eventSourceFactory` implementations alongside `createInMemoryReflectiveTransport()` for deterministic offline unit and integration testing.

## Nx Targets

```bash
pnpm nx lint data-access-ts-reflective-api
pnpm nx typecheck data-access-ts-reflective-api
pnpm nx test data-access-ts-reflective-api
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `data-access-ts-reflective-api` | Vitest V8 (`@vitest/coverage-v8`) | **94.8%** | **93.7%** | **95.7%** | **83.2%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
