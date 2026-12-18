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
- **HTTP Status Normalization**: `400`/`422` → `VALIDATION`, `401` → `UNAUTHORIZED`, `403` → `FORBIDDEN`, `404` → `NOT_FOUND`, `408`/`504` → `TIMEOUT`, `409` → `CONFLICT`, `429` → `RATE_LIMITED`, `502`/`503` → `UNAVAILABLE`.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Fetch API** | [MDN: Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) | Default HTTP transport (`globalThis.fetch`), replaceable via `fetchFn` |
| **Server-Sent Events** | [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) | Live ingestion progress stream (`/topics/{id}/events`) through `eventSourceFactory` |
| **HTTP Status Codes** | [RFC 9110 §15](https://www.rfc-editor.org/rfc/rfc9110#section-15) | Status-to-`ErrorCode` mapping in `mapHttpStatusToErrorCode` |
| **FastAPI** | [FastAPI Documentation](https://fastapi.tiangolo.com/) | Server side of this client (planned `apps/api-reflective-learning`, default `/api/v1` prefix) |
| **Exponential Backoff & Jitter** | [AWS Architecture Blog](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) | Retry policy applied through `retryOptions` |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `reflective-api.client` | `ReflectiveLearningApiClient` | `class` | `IReflectiveLearningService` implementation (see endpoint map below) plus `buildUrl(path, query)` |
| `reflective-api-types` | `ReflectiveApiClientConfig` | `interface` | `baseUrl`, `apiPrefix` (`/api/v1`), `getAuthToken`, `defaultHeaders`, `fetchFn`, `eventSourceFactory`, `retryOptions` |
| `reflective-api-types` | `ReflectiveFetchFn`, `ReflectiveHttpRequestInit`, `ReflectiveHttpResponseLike` | `type` / `interface` | Minimal `fetch`-compatible transport contract |
| `reflective-api-types` | `EventSourceFactory`, `EventSourceLike`, `SseMessageEventLike` | `type` / `interface` | Minimal `EventSource`-compatible SSE contract |
| `reflective-api-error` | `mapHttpStatusToErrorCode`, `normalizeReflectiveApiError`, `extractErrorMessageFromBody`, `isDataAccessError` | `function` | HTTP and transport error normalization to `DataAccessError` |
| `reflective-api-memory-transport` | `InMemoryReflectiveTransport`, `createInMemoryReflectiveTransport` | `interface` / `function` | Deterministic in-memory backend with SSE emitters and queued failure responses for tests |

### Endpoint Map (`ReflectiveLearningApiClient`)

| Method | HTTP | Path (under `apiPrefix`) |
| :--- | :--- | :--- |
| `ingestTopic` | `POST` | `/topics/ingest` |
| `subscribeIngestionEvents` | SSE | `/topics/{topicId}/events` |
| `listTopics` | `GET` | `/topics` |
| `getChapters` | `GET` | `/topics/{topicId}/chapters` |
| `getMcqAvailability` | `GET` | `/topics/{topicId}/quizzes/mcq/availability` |
| `createMcqQuiz` | `POST` | `/topics/{topicId}/quizzes/mcq` |
| `submitMcqQuiz` | `POST` | `/quizzes/mcq/{sessionId}/submit` |
| `listProgress` | `GET` | `/progress` |
| `getTopicProgress` | `GET` | `/topics/{topicId}/progress` |
| `completeChapter` | `PUT` | `/topics/{topicId}/progress/chapters/{chapterIndex}` |
| `listSubjectiveQuestions` | `GET` | `/topics/{topicId}/subjective-questions` |
| `gradeSubjectiveAnswer` | `POST` | `/subjective-questions/{questionId}/grade` |
| `listKeywordsForCuration` | `GET` | `/topics/{topicId}/curation/keywords` |
| `curateKeyword` | `PATCH` | `/topics/{topicId}/curation/keywords/{keywordId}` |
| `curateSubjectiveQuestion` | `PATCH` | `/topics/{topicId}/curation/questions/{questionId}` |
| `compareExtractors` | `GET` | `/topics/{topicId}/debug/extractors` |

## Usage Examples

### 1. Browser Client with Auth, Retry and SSE Progress

```ts
import { ReflectiveLearningApiClient } from '@mono-magic/data-access-ts-reflective-api';

const client = new ReflectiveLearningApiClient({
  baseUrl: 'http://localhost:8000',
  getAuthToken: () => sessionStorage.getItem('token'),
  eventSourceFactory: (url) => new EventSource(url),
  retryOptions: { maxAttempts: 4, baseDelayMs: 250 },
});

const accepted = await client.ingestTopic({ title: 'Photosynthesis', sourceKind: 'wikipedia', queryOrUri: 'Photosynthesis' });
if (!accepted.ok) throw accepted.error; // DataAccessError, e.g. VALIDATION or UNAVAILABLE

const unsubscribe = await client.subscribeIngestionEvents(accepted.value.topicId, (event) => {
  console.log(event.status, `${event.progressPercent}%`, event.message);
});
```

### 2. Chapter-Gated MCQ Quiz

```ts
const quiz = await client.createMcqQuiz(topicId, /* maxParagraphIndex */ 9); // every unseen question, random order
if (quiz.ok) {
  render(quiz.value); // server-shuffled options
}
```

### 3. Offline Tests with the In-Memory Transport

```ts
import { createInMemoryReflectiveTransport, ReflectiveLearningApiClient } from '@mono-magic/data-access-ts-reflective-api';
import { runReflectiveLearningServiceContractTests } from '@mono-magic/data-access-ts-interfaces/testing';

const transport = createInMemoryReflectiveTransport();
const client = new ReflectiveLearningApiClient({
  baseUrl: 'http://localhost:8000',
  fetchFn: transport.fetchFn,
  eventSourceFactory: transport.eventSourceFactory,
});

transport.queueFailureResponse(503, { detail: 'warming up' }, 1); // first call fails, retry succeeds
runReflectiveLearningServiceContractTests(async () => client);
```

## Server Contract (OpenAPI)

`src/lib/generated/reflective-api.openapi.ts` is generated by
[openapi-typescript](https://openapi-ts.dev/) from the committed spec of
[`api-reflective-learning`](../../../apps/api-reflective-learning/README.md)
(`apps/api-reflective-learning/openapi.json`). It is internal: not exported.

- `reflective-api.contract.ts` asserts at compile time that every server response schema fits
  the DTO this client returns, and every request body the client sends fits the server
  schema. A breaking API change fails `typecheck` here.
- `reflective-api.openapi.spec.ts` fails when the generated file is stale.
- The project depends implicitly on `api-reflective-learning`, so `nx affected` re-checks it
  whenever the API changes.

## Nx Targets

```bash
pnpm nx run data-access-ts-reflective-api:openapi-types   # regenerate from openapi.json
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
| `data-access-ts-reflective-api` | Vitest V8 (`@vitest/coverage-v8`) | **94.6%** | **93.7%** | **94.7%** | **84.8%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
