# `@mono-magic/data-access-ts-interfaces` (`libs/data-access/ts-interfaces`)

> Framework- and vendor-agnostic TypeScript data-access contracts (auth, repository, storage, realtime, payments, caching and distributed locks, Reflective Learning), abstract base classes, Protobuf wire codecs, and Liskov Substitution contract compliance suites that every concrete provider must pass.

- **npm Package**: `@mono-magic/data-access-ts-interfaces` (private workspace package, ESM) with three entry points: `.` (contracts), `./testing` (compliance suites) and `./proto` (Protobuf-ES messages and codecs)
- **Nx Project**: `data-access-ts-interfaces`
- **Tags**: `scope:data-access`, `type:interfaces`, `lang:ts`
- **Workspace Dependencies**: `@mono-magic/proto-contracts` (generated Protobuf-ES), `@mono-magic/utils-ts-core` (`Result`, `ErrorCode`)
- **Domain Boundary**: Contracts only (`type:interfaces`). No vendor SDKs and no I/O. Concrete providers (`ts-firebase`, `ts-supabase`, `ts-reflective-api`) and `libs/features/*` depend on it; it must never import a provider, `libs/ui/*` or `libs/features/*`.
- **Coverage minimum**: `>= 80%` across lines, statements, functions, and branches.

## Architecture

- **Errors as values**: every async contract method returns `Promise<Result<T, DataAccessError>>`. `DataAccessError` carries the canonical `ErrorCode` shared with `utils-ts-core`, `py-interfaces` and the `monomagic.common.v1` proto.
- **Interface + abstract base**: each domain has an `I*` interface and a `Base*` abstract class. Providers extend the base so new optional methods can ship with defaults without breaking implementations.
- **Proto parity**: DTOs mirror the `proto-contracts` messages; `./proto` exposes `toProto*` / `fromProto*` / `roundtrip*Proto` codecs so services can exchange the same shapes over gRPC, Connect or binary payloads.
- **Contract compliance (LSP)**: `./testing` exports Vitest suites (`runDataRepositoryContractTests`, …) that each provider runs against its own factory, guaranteeing substitutability.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Liskov Substitution Principle** | [Wikipedia: Liskov substitution principle](https://en.wikipedia.org/wiki/Liskov_substitution_principle) | Shared contract suites prove every provider is interchangeable |
| **Protobuf-ES v2** | [Protobuf-ES](https://github.com/bufbuild/protobuf-es) | `create`, `toBinary` / `fromBinary`, `toJson` / `fromJson` in the `./proto` codecs |
| **Protocol Buffers v3** | [proto3 Language Guide](https://protobuf.dev/programming-guides/proto3/) | Wire schema the DTOs mirror (`libs/data-access/proto-contracts`) |
| **Well-Known Types** | [google.protobuf.Timestamp / Value](https://protobuf.dev/reference/protobuf/google.protobuf/) | ISO timestamps and JSON payload mapping in codecs |
| **TypeScript Abstract Classes** | [TypeScript Handbook: Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html#abstract-classes-and-members) | `Base*` provider skeletons |
| **Vitest** | [Vitest API](https://vitest.dev/api/) | Contract compliance suites in `./testing` |

## Public API

### Contracts (`@mono-magic/data-access-ts-interfaces`)

| Domain | Symbols | Kind | Description |
| :--- | :--- | :--- | :--- |
| `common` | `DataAccessError`, `createDataAccessError` | `interface` / `function` | Canonical error (`code`, `message`, `details`, `retryable`, `cause`) and its factory |
| `common` | `QuerySpec<T>`, `FilterSpec<T>`, `FilterOperator`, `SortSpec<T>`, `SortDirection`, `PaginatedResult<T>` | `interface` / `type` | Vendor-agnostic filtering (`eq`, `neq`, `in`, `gt`, `gte`, `lt`, `lte`, `contains`), sorting, offset / cursor pagination and paged results |
| `auth` | `IAuthProvider`, `BaseAuthProvider`, `AuthSession`, `UserClaims`, `SignInWithEmailInput`, `SignUpWithEmailInput`, `SocialSignInOptions`, `OAuthProvider` | `interface` / `class` / `type` | Email and OAuth sign-in, sessions, token refresh / verify and auth-state stream |
| `auth` | `ISocialAuthProvider`, `BaseSocialAuthProvider`, `I{Google,GitHub,Apple,Microsoft,Facebook,Twitter,Discord,LinkedIn,GitLab}AuthProvider` | `interface` / `class` | Opt-in per-provider social sign-in capabilities |
| `auth` | `isSocialAuthProvider`, `has{Google,GitHub,Apple,Microsoft,Facebook,Twitter,Discord,LinkedIn,GitLab}Auth` | `function` | Runtime capability type guards |
| `repository` | `IDataRepository<TEntity, TId>`, `BaseDataRepository<TEntity, TId>` | `interface` / `class` | `findById`, `findMany`, `create`, `update`, `delete`, `transaction` |
| `storage` | `IStorageProvider`, `BaseStorageProvider`, `StorageObjectMeta`, `UploadOptions`, `SignedUrlOptions`, `SignedUrlResponse` | `interface` / `class` | `upload`, `download`, `getSignedUrl`, `delete`, `list` |
| `realtime` | `IRealtimeProvider`, `BaseRealtimeProvider`, `RealtimeEnvelope<T>`, `PresenceState` | `interface` / `class` | Channel `publish`, `subscribe` and `presence` |
| `payments` | `IPaymentProvider`, `BasePaymentProvider`, `Money`, `PaymentIntent`, `PaymentStatus`, `CreatePaymentIntentInput` | `interface` / `class` / `type` | Payment intents in minor currency units |
| `caching` | `ICacheProvider`, `BaseCacheProvider`, `CacheEntry`, `CacheSetOptions`, `CacheStats` | `interface` / `class` | Key/value cache: `get`, `set` (optional `ttlSeconds`), `delete`, `exists`, `getEntry`, `getStats` (hits, misses, key count), `clear` |
| `caching` | `IDistributedLock`, `BaseDistributedLock`, `LockLease` | `interface` / `class` | Lease-based distributed lock: `acquire(resourceKey, ttlMs)`, `renew`, `release`, `isLocked` |
| `reflective` | `IReflectiveLearningService`, `BaseReflectiveLearningService` | `interface` / `class` | Topic ingestion (+ SSE progress), chapters, MCQ availability and no-repeat quizzes, per-topic progress (chapters completed, overall score), subjective grading, keyword / question curation, extractor comparison |
| `reflective` | `ReflectiveSourceKind`, `ReflectiveIngestionStatus`, `ReflectiveGradeBand`, `IngestTopicInput`, `IngestTopicAcceptedDTO`, `IngestionProgressEvent`, `ReflectiveTopicSummaryDTO`, `TopicChapterPageDTO`, `ReflectiveParagraphDTO`, `ReflectiveKeywordDTO`, `ReflectiveMcqOptionDTO`, `ReflectiveMcqQuestionDTO`, `ReflectiveMcqQuizSessionDTO`, `McqAnswerSubmissionItem`, `McqQuestionEvaluationDTO`, `McqQuizSubmissionResultDTO`, `ReflectiveMcqAvailabilityDTO`, `ReflectiveTopicProgressDTO`, `ReflectiveSubjectiveQuestionDTO`, `ReflectiveSubjectiveGradeResultDTO`, `ExtractorComparisonDTO` | `type` / `interface` | Reflective Learning DTOs, mirrored from `monomagic.reflective.v1` |

### Protobuf Codecs (`@mono-magic/data-access-ts-interfaces/proto`)

Re-exports every generated `@mono-magic/proto-contracts` namespace (`aiPb`, `authPb`, `cachePb`, `errorsPb`, `paginationPb`, `paymentsPb`, `realtimePb`, `reflectivePb`, `storagePb`) plus these codecs:

| DTO | Encode / Decode / Roundtrip | Proto Message |
| :--- | :--- | :--- |
| (any) | `roundtripProtoMessage(schema, message)` | Any Protobuf-ES v2 schema |
| `DataAccessError` | `toProtoDataAccessError`, `fromProtoDataAccessError`, `roundtripDataAccessErrorProto` | `monomagic.common.v1.DataAccessError` |
| `QuerySpec<T>` | `toProtoQuerySpec`, `fromProtoQuerySpec`, `roundtripQuerySpecProto` | `monomagic.common.v1.QuerySpec` |
| `UserClaims` / `AuthSession` | `toProtoUserClaims`, `fromProtoUserClaims`, `roundtripUserClaimsProto`, `toProtoAuthSession`, `fromProtoAuthSession`, `roundtripAuthSessionProto` | `monomagic.auth.v1` |
| `StorageObjectMeta` / `SignedUrlResponse` | `toProto…`, `fromProto…`, `roundtrip…Proto` | `monomagic.storage.v1` |
| `RealtimeEnvelope<T>` / `PresenceState` | `toProto…`, `fromProto…`, `roundtrip…Proto` | `monomagic.realtime.v1` |
| `Money` / `PaymentIntent` | `toProto…`, `fromProto…`, `roundtrip…Proto` | `monomagic.payments.v1` |
| `CacheEntry` / `LockLease` / `CacheStats` | `toProtoCacheEntry`, `fromProtoCacheEntry`, `roundtripCacheEntryProto`, `toProtoLockLease`, `fromProtoLockLease`, `roundtripLockLeaseProto`, `toProtoCacheStats`, `fromProtoCacheStats`, `roundtripCacheStatsProto` | `monomagic.cache.v1` |
| `ReflectiveTopicSummaryDTO` | `toProtoTopicRecord`, `fromProtoTopicRecord`, `roundtripTopicRecordProto` (`TopicRecordCodecOptions`) | `monomagic.reflective.v1.TopicRecord` |
| `ReflectiveMcqQuestionDTO` | `toProtoMcqQuestion`, `fromProtoMcqQuestion`, `roundtripMcqQuestionProto` (`McqQuestionCodecOptions`) | `monomagic.reflective.v1.McqQuestion` |
| `ReflectiveSubjectiveGradeResultDTO` | `toProtoSubjectiveGradeResult`, `fromProtoSubjectiveGradeResult`, `roundtripSubjectiveGradeResultProto` (`SubjectiveGradeResultCodecOptions`) | `monomagic.reflective.v1.SubjectiveGradeResult` |

### Contract Compliance Suites (`@mono-magic/data-access-ts-interfaces/testing`)

| Symbol | Description |
| :--- | :--- |
| `runDataRepositoryContractTests`, `runAuthProviderContractTests`, `runStorageProviderContractTests`, `runRealtimeProviderContractTests`, `runPaymentProviderContractTests`, `runCacheProviderContractTests`, `runDistributedLockContractTests`, `runReflectiveLearningServiceContractTests` | Vitest `describe` blocks run against a provider factory |
| `ContractTestEntity`, `expectOk` | Entity shape (`id`, `name`, `score`) used by the repository suite, and a helper that unwraps an ok `Result` or fails the test |

## Usage Examples

### 1. Writing a New Provider

```ts
import {
  BaseDataRepository,
  createDataAccessError,
  type DataAccessError,
  type PaginatedResult,
  type QuerySpec,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';

export class MapRepository<T extends { readonly id: string }> extends BaseDataRepository<T, string> {
  private readonly rows = new Map<string, T>();

  public async findById(id: string): Promise<Result<T | null, DataAccessError>> {
    return ok(this.rows.get(id) ?? null);
  }

  public async delete(id: string): Promise<Result<void, DataAccessError>> {
    return this.rows.delete(id) ? ok(undefined) : err(createDataAccessError('NOT_FOUND', `No row ${id}`));
  }
  // ...findMany, create, update
}
```

### 2. Proving Substitutability

```ts
import { runDataRepositoryContractTests, type ContractTestEntity } from '@mono-magic/data-access-ts-interfaces/testing';

runDataRepositoryContractTests(async () => new MapRepository<ContractTestEntity>());
```

### 3. Exchanging DTOs over Protobuf

```ts
import { toBinary } from '@bufbuild/protobuf';
import { fromProtoQuerySpec, paginationPb, toProtoQuerySpec } from '@mono-magic/data-access-ts-interfaces/proto';

const wire = toBinary(paginationPb.QuerySpecSchema, toProtoQuerySpec({ limit: 20, sort: [{ field: 'score', direction: 'desc' }] }));
// ...send `wire` to a Python or Go service, or decode a response:
const query = fromProtoQuerySpec(response);
```

## Nx Targets

```bash
pnpm nx lint data-access-ts-interfaces
pnpm nx typecheck data-access-ts-interfaces
pnpm nx test data-access-ts-interfaces -- --coverage
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `data-access-ts-interfaces` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **92.8%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
