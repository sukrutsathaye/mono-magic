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

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `result` | `Result<T, E = Error>` | `type` | Discriminated union `{ ok: true; value: T }` \| `{ ok: false; error: E }` |
| `result` | `ok`, `err` | `function` | Construct a success or failure `Result` |
| `result` | `isOk`, `isErr` | `function` | Type guards narrowing a `Result` to its success or failure branch |
| `result` | `mapResult`, `flatMapResult` | `function` | Transform the success value, or chain another `Result`-returning step |
| `result` | `unwrapOr` | `function` | Return the success value or a fallback |
| `error` | `ErrorCode` | `type` | `VALIDATION` \| `NOT_FOUND` \| `UNAUTHORIZED` \| `FORBIDDEN` \| `CONFLICT` \| `RATE_LIMITED` \| `TIMEOUT` \| `UNAVAILABLE` \| `INTERNAL` |
| `error` | `AppErrorOptions` | `interface` | `code`, optional `details`, `cause` and `retryable` |
| `error` | `AppError` | `class` | Structured error carrying `code`, `details` and `retryable` |
| `error` | `invariant` | `function` | Assertion that throws `AppError` (default code `VALIDATION`) when the condition is falsy |
| `retry` | `RetryOptions` | `interface` | `maxAttempts` (3), `baseDelayMs` (100), `maxDelayMs` (5000), `jitter` (true), `signal`, `shouldRetry` |
| `retry` | `retryWithBackoff` | `async function` | Runs an async function with capped exponential backoff, rethrowing the last error |
| `event-bus` | `EventListener<TPayload>` | `type` | Listener callback signature |
| `event-bus` | `TypedEventBus<TEvents>` | `class` | Strongly typed pub/sub with `on`, `once`, `off` and `emit`; `on` / `once` return an unsubscribe function |

## Usage Examples

### 1. `Result<T, E>` Error Handling

```ts
import { AppError, err, flatMapResult, isErr, mapResult, ok, type Result } from '@mono-magic/utils-ts-core';

function parseAge(raw: string): Result<number, AppError> {
  const age = Number(raw);
  return Number.isInteger(age) && age >= 0
    ? ok(age)
    : err(new AppError(`Invalid age: ${raw}`, { code: 'VALIDATION', details: { raw } }));
}

const result = flatMapResult(parseAge('42'), (age) =>
  age >= 18 ? ok(age) : err(new AppError('Must be an adult', { code: 'FORBIDDEN' })),
);
const label = mapResult(result, (age) => `${age} years`);
if (isErr(label)) {
  console.error(label.error.code, label.error.message);
}
```

### 2. Assertions & Abortable Retry

```ts
import { AppError, invariant, retryWithBackoff } from '@mono-magic/utils-ts-core';

invariant(userId, 'userId is required'); // narrows `userId` to truthy, throws AppError('VALIDATION')

const controller = new AbortController();
const profile = await retryWithBackoff(
  async () => {
    const res = await fetch(`/api/users/${userId}`, { signal: controller.signal });
    if (res.status === 503) throw new AppError('Service unavailable', { code: 'UNAVAILABLE' }); // retryable by default
    return res.json();
  },
  { maxAttempts: 5, baseDelayMs: 200, signal: controller.signal },
);
```

### 3. Typed Event Bus

```ts
import { TypedEventBus } from '@mono-magic/utils-ts-core';

type AppEvents = { saved: { id: string }; failed: { reason: string } };
const bus = new TypedEventBus<AppEvents>();

const unsubscribe = bus.on('saved', ({ id }) => console.log('saved', id));
bus.once('failed', ({ reason }) => console.warn(reason));
bus.emit('saved', { id: '123' });
unsubscribe();
```

## Nx Targets

```bash
pnpm nx lint utils-ts-core
pnpm nx typecheck utils-ts-core
pnpm nx test utils-ts-core -- --coverage
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `utils-ts-core` | Vitest V8 (`@vitest/coverage-v8`) | **97.3%** | **97.3%** | **100.0%** | **97.9%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
