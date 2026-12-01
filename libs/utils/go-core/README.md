# `go-utils-core` (`libs/utils/go-core`)

> Pure, zero-dependency Go standard library (`go 1.24.3`) core utility packages providing structured errors, context-aware retry with backoff/jitter, correlation-ID JSON logging, and thread-safe telemetry primitives for `mono-magic` Go services and tools.

- **Go Module**: `github.com/sukrutsathaye/mono-magic/libs/utils/go-core` (`go 1.24.3`, zero external dependencies)
- **Nx Project**: `go-utils-core`
- **Tags**: `scope:utils`, `type:util`, `lang:go`
- **Domain Boundary**: Pure standard-library utilities only (`scope:utils`). Must never depend on `libs/ui/*`, `libs/data-access/*`, `libs/features/*`, or external network/storage drivers.

## Architecture & Concurrency Safety

All packages follow idiomatic Go conventions: `context.Context` is accepted as the first argument on cancellable operations (`retry.Do`), errors are wrapped with `fmt.Errorf("...: %w", ...)` so callers can inspect causes via `errors.Is` and `errors.As`, mutable slices/maps are defensively cloned (`apperror.CloneDetails`, `logging.WithAttrs`), and shared in-memory primitives (`telemetry.RingBuffer`, `telemetry.SlidingWindow`) are protected with `sync.RWMutex` and verified under `go test -race`.

## Official Documentation & References

| Topic / Standard Library Package | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Go Language & Workspace (`go.work`)** | [Go 1.24 Documentation](https://go.dev/doc/) | Zero-dependency Go 1.24 module managed inside root `go.work` |
| **`errors` & `%w` Wrapping** | [Go `errors` Package](https://pkg.go.dev/errors) | Structured `AppError` unwrapping (`errors.Is`/`errors.As`) and `%w` wrapping in `retry.Do` |
| **`log/slog`** | [Go `log/slog` Package](https://pkg.go.dev/log/slog) | Structured JSON logging with automatic `correlation_id` context propagation |
| **`context`** | [Go `context` Package](https://pkg.go.dev/context) | Cancellation and deadline propagation across retry loops and backoff timers |
| **`sync` & Race Detector** | [Go Data Race Detector](https://go.dev/doc/articles/race_detector) | Lock-safe `RingBuffer[T]` and `SlidingWindow` verified under `go test -race` |

## Public API

| Package | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `apperror` | `ErrorCode` (`CodeValidation`, `CodeNotFound`, `CodeUnauthorized`, `CodeForbidden`, `CodeConflict`, `CodeRateLimited`, `CodeTimeout`, `CodeUnavailable`, `CodeInternal`) | `type` / `const` | Canonical application error codes |
| `apperror` | `AppError`, `Envelope`, `Option` | `struct` / `type` | Structured error with `Error()`, `Unwrap()`, `Is()`, `CloneDetails()`, `ToEnvelope()`, `MarshalJSON()` |
| `apperror` | `New`, `Wrap`, `WithRetryable`, `WithDetails` | `func` | Constructors and functional options with defensive deep cloning of `Details` |
| `apperror` | `DefaultRetryable`, `IsCode`, `IsRetryable` | `func` | Retryability defaults and `errors.As`-based inspection helpers |
| `retry` | `Config`, `DefaultConfig`, `ErrNilFunc` | `struct` / `func` / `var` | Retry configuration with injectable `Sleep` and `RandFloat64` test hooks |
| `retry` | `ComputeDelay`, `Do[T any]` | `func` | Exponential backoff with symmetric jitter and context-aware generic retry loop (`%w` wrapped errors) |
| `logging` | `CorrelationIDAttrKey`, `CorrelationHandler` | `const` / `struct` | `slog.Handler` wrapper injecting `correlation_id` from `context.Context` |
| `logging` | `WithCorrelationID`, `CorrelationIDFromContext`, `NewCorrelationHandler`, `NewJSONLogger` | `func` | Context helpers and JSON `slog.Logger` constructors |
| `telemetry` | `RingBuffer[T]`, `NewRingBuffer[T]` | `struct` / `func` | Generic fixed-capacity FIFO circular buffer (`Push`, `Len`, `Cap`, `Snapshot`, `Reset`) |
| `telemetry` | `SlidingWindow`, `WindowStats`, `NewSlidingWindow` | `struct` / `func` | Time-bounded numeric aggregator (`Add`, `Stats`, `Reset`) computing `Count`, `Sum`, `Min`, `Max`, `Mean`, `P95` |

## Usage Examples

### 1. Structured Errors & Context-Aware Retry (`apperror` + `retry`)

```go
err := apperror.Wrap(
	apperror.CodeUnavailable,
	"upstream datastore unavailable",
	cause,
	apperror.WithDetails(map[string]any{"region": "us-east-1"}),
)

cfg := retry.DefaultConfig()
cfg.ShouldRetry = apperror.IsRetryable

result, err := retry.Do(ctx, cfg, func(ctx context.Context) (string, error) {
	return fetchRemote(ctx)
})
if errors.Is(err, context.DeadlineExceeded) {
	// retry.Do wraps returned errors with %w, preserving errors.Is / errors.As
}
```

### 2. Correlation-ID JSON Logging (`logging`)

```go
logger := logging.NewJSONLogger(os.Stdout, slog.LevelInfo)
ctx := logging.WithCorrelationID(context.Background(), "req-42")
logger.InfoContext(ctx, "request completed", slog.Int("status", 200))
```

### 3. Thread-Safe Telemetry (`telemetry`)

```go
sw := telemetry.NewSlidingWindow(time.Minute)
sw.Add(time.Now(), 42.0)
stats := sw.Stats(time.Now())
fmt.Printf("count=%d mean=%.2f p95=%.2f\n", stats.Count, stats.Mean, stats.P95)
```

## Nx Targets

```bash
pnpm nx lint go-utils-core   # gofmt -l check && go vet ./...
pnpm nx test go-utils-core   # go test -race -cover -coverprofile=coverage.out ./...
pnpm nx build go-utils-core  # go build ./...
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `go-utils-core` | Go Test (`go test -race -cover`) | **97.8%** | **97.8%** | **97.8%** | **97.8%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
