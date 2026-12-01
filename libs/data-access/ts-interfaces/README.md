# `@mono-magic/data-access-ts-interfaces` (`libs/data-access/ts-interfaces`)

> Framework- and vendor-agnostic TypeScript data-access contracts (auth, repository, storage, realtime, payments, Reflective Learning), abstract base classes, Protobuf wire codecs, and Liskov Substitution contract compliance suites that every concrete provider must pass.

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

## Contracts

- `common/query.interface.ts`: `DataAccessError`, `createDataAccessError`, `QuerySpec<T>`, `FilterSpec<T>`, `SortSpec<T>`, `PaginatedResult<T>`
- `auth/auth.interface.ts`: `IAuthProvider`, `BaseAuthProvider`, `AuthSession`, `UserClaims`, `OAuthProvider`
- `repository/repository.interface.ts`: `IDataRepository<TEntity, TId>`, `BaseDataRepository<TEntity, TId>`
- `storage/storage.interface.ts`: `IStorageProvider`, `BaseStorageProvider`, `StorageObjectMeta`, `SignedUrlResponse`
- `realtime/realtime.interface.ts`: `IRealtimeProvider`, `BaseRealtimeProvider`, `RealtimeEnvelope<T>`, `PresenceState`
- `payments/payment.interface.ts`: `IPaymentProvider`, `BasePaymentProvider`, `PaymentIntent`, `Money`, `PaymentStatus`
- `@mono-magic/data-access-ts-interfaces/testing`: `runDataRepositoryContractTests`, `runAuthProviderContractTests`, `runStorageProviderContractTests`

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
| `data-access-ts-interfaces` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **97.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
