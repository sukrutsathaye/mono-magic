# `@mono-magic/utils-ts-core` (`libs/utils/ts-core`)

> Pure, stateless, zero-dependency TypeScript core primitives: a discriminated `Result<T, E>` type, canonical `AppError` / `ErrorCode` errors, `invariant` assertions, abortable `retryWithBackoff`, and a strongly typed `TypedEventBus`.

- **npm Package**: `@mono-magic/utils-ts-core` (private workspace package, ESM, zero runtime dependencies)
- **Nx Project**: `utils-ts-core`
- **Tags**: `scope:utils`, `type:util`, `lang:ts`
- **Domain Boundary**: Pure, side-effect-free utilities only (`scope:utils`). Must never import from `libs/ui/*`, `libs/data-access/*`, `libs/features/*`, or perform network/storage I/O. Data-access providers build on these primitives, never the other way around.
- **Coverage minimum**: `>= 90%` across lines, statements, functions, and branches.

## Architecture

- **Errors as values**: fallible functions return `Result<T, E>` (`{ ok: true, value }` | `{ ok: false, error }`) instead of throwing, and compose with `mapResult` / `flatMapResult`. `ErrorCode` is the same canonical set used by `go-core` (`apperror`), `py-common` (`ErrorCode`) and the `proto-contracts` error envelope, so errors map 1:1 across languages.
- **Retryability lives on the error**: `AppError.retryable` defaults to `true` for `RATE_LIMITED`, `TIMEOUT` and `UNAVAILABLE`, and `retryWithBackoff` honours it by default.
- **Backoff**: capped exponential delay (`baseDelayMs * 2^(attempt-1)`, max `maxDelayMs`) with optional full jitter, cancellable through an `AbortSignal`.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **TypeScript Discriminated Unions** | [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions) | `Result<T, E>` narrowing via the `ok` discriminant and `isOk` / `isErr` type guards |
| **Assertion Functions** | [TypeScript 3.7: Assertion Functions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#assertion-functions) | `invariant(condition, …): asserts condition` narrows types after the call |
| **`Error.cause`** | [MDN: Error cause](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause) | `AppError` preserves the underlying cause for debugging and logging |
| **`AbortSignal`** | [MDN: AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) | Cancels pending `retryWithBackoff` sleeps |
| **Exponential Backoff & Jitter** | [AWS Architecture Blog: Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) | Full-jitter algorithm used by `retryWithBackoff` |
| **Vitest** | [Vitest Coverage](https://vitest.dev/guide/coverage) | Unit tests with V8 coverage thresholds |

## Nx Targets

```bash
pnpm nx lint utils-ts-core
pnpm nx typecheck utils-ts-core
pnpm nx test utils-ts-core -- --coverage
```

## Usage

```ts
import { ok, err, AppError, invariant, retryWithBackoff, TypedEventBus } from '@mono-magic/utils-ts-core';

const res = ok(42);
invariant(res.ok, 'Expected ok result');

const bus = new TypedEventBus<{ saved: { id: string } }>();
const unsubscribe = bus.on('saved', ({ id }) => console.log(id));
bus.emit('saved', { id: '123' });
unsubscribe();

const value = await retryWithBackoff(async () => 'done', { maxAttempts: 3, baseDelayMs: 10 });
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `utils-ts-core` | Vitest V8 (`@vitest/coverage-v8`) | **97.3%** | **97.3%** | **100.0%** | **97.9%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
