# `py-utils-common` (`libs/utils/py-common`)

> Pure, stateless Python 3.12 common utilities for `mono-magic`: single-line JSON logging with `ContextVar` correlation IDs, canonical immutable error envelopes, and frozen Pydantic v2 base settings shared by every Python service.

- **Python Package**: `py-utils-common` (import path `py_utils_common`, PEP 561 `py.typed`, `requires-python >= 3.12`)
- **Runtime Dependencies**: `pydantic >= 2.10`, `pydantic-settings >= 2.6`
- **Nx Project**: `py-utils-common`
- **Tags**: `scope:utils`, `type:util`, `lang:py`
- **Domain Boundary**: Pure utilities only (`scope:utils`). Must never import `libs/data-access/*` or `libs/features/*`, and performs no network or storage I/O. Services and data-access providers (`py-interfaces`, `py-reflective-nlp`) depend on it, never the reverse.

## Architecture & Boundaries

- **Correlation IDs** live in a `contextvars.ContextVar`, so they follow `asyncio` tasks and threads without being passed through call stacks. `JsonFormatter` injects the current ID into every record.
- **Errors**: `AppError` is an immutable exception (attributes cannot be set or deleted after construction, `details` is a read-only `MappingProxyType`) that converts to the frozen `ErrorEnvelope` wire model. `ErrorCode` matches `utils-ts-core`, `go-core` (`apperror`) and the `monomagic.common.v1.ErrorCode` proto enum.
- **Settings**: `BaseAppSettings` is a frozen `pydantic-settings` model that services subclass to add their own fields, loaded from environment variables or keyword arguments.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **`contextvars`** | [Python `contextvars`](https://docs.python.org/3/library/contextvars.html) | Async-safe correlation ID propagation |
| **`logging`** | [Python Logging HOWTO](https://docs.python.org/3/howto/logging.html) | Standard-library loggers with a custom JSON `Formatter` |
| **`enum.StrEnum`** | [Python `enum.StrEnum`](https://docs.python.org/3/library/enum.html#enum.StrEnum) | String-valued `ErrorCode` that serializes cleanly to JSON |
| **Pydantic v2** | [Pydantic Models](https://docs.pydantic.dev/latest/concepts/models/) | Frozen `ErrorEnvelope` wire model with field validation |
| **pydantic-settings** | [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/) | Environment-driven `BaseAppSettings` |
| **uv** | [uv Workspaces](https://docs.astral.sh/uv/concepts/projects/workspaces/) | Package is a member of the root `uv` workspace |
| **Ruff / Pyright / pytest** | [Ruff](https://docs.astral.sh/ruff/), [Pyright](https://microsoft.github.io/pyright/), [pytest-cov](https://pytest-cov.readthedocs.io/) | Lint and format, strict type checking, and coverage gate |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `logging` | `JsonFormatter` | `class` | `logging.Formatter` emitting one JSON object per record: `timestamp`, `level`, `logger`, `message`, `correlation_id`, plus `extra` and `exception` when present |
| `logging` | `correlation_id_var` | `ContextVar[str \| None]` | Underlying context variable holding the current correlation ID |
| `logging` | `get_correlation_id`, `set_correlation_id`, `reset_correlation_id` | `function` | Read, set (returns a `Token`) and restore the correlation ID |
| `logging` | `correlation_context` | `contextmanager` | Scopes a correlation ID to a `with` block and restores the previous value on exit |
| `logging` | `configure_logging` | `function` | Attaches a single `JsonFormatter` stream handler to the root or a named logger (idempotent) |
| `logging` | `get_logger` | `function` | Returns a named standard-library logger |
| `errors` | `ErrorCode` | `StrEnum` | `VALIDATION`, `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `CONFLICT`, `RATE_LIMITED`, `TIMEOUT`, `UNAVAILABLE`, `INTERNAL` |
| `errors` | `ErrorEnvelope` | `BaseModel` (frozen) | Wire model `{ code, message, details, retryable, correlation_id }` |
| `errors` | `AppError` | `Exception` | Immutable exception with `code`, `message`, `details`, `retryable` and `to_envelope(correlation_id=...)` |
| `settings` | `Environment` | `Literal` | `development` \| `staging` \| `production` \| `test` |
| `settings` | `LogLevel` | `Literal` | `DEBUG` \| `INFO` \| `WARNING` \| `ERROR` \| `CRITICAL` |
| `settings` | `BaseAppSettings` | `BaseSettings` (frozen) | `app_name`, `environment`, `log_level`, `debug` and the `is_production` property |

## Usage Examples

### 1. Structured JSON Logging with Correlation IDs

```python
from py_utils_common import configure_logging, correlation_context, get_logger

configure_logging("INFO")
logger = get_logger(__name__)

with correlation_context("req-42"):
    logger.info("request completed", extra={"status": 200})
# {"timestamp": "...", "level": "INFO", "logger": "__main__", "message": "request completed",
#  "correlation_id": "req-42", "extra": {"status": 200}}
```

### 2. Raising and Serializing Errors

```python
from py_utils_common import AppError, ErrorCode, get_correlation_id


def load_entry(entry_id: str) -> dict[str, str]:
    raise AppError(
        ErrorCode.NOT_FOUND, f"Entry {entry_id} not found", details={"entry_id": entry_id}
    )


try:
    load_entry("abc")
except AppError as error:
    envelope = error.to_envelope(correlation_id=get_correlation_id())
    body = envelope.model_dump_json()  # {"code": "NOT_FOUND", "message": "...", ...}
```

### 3. Service Settings

```python
from pydantic import Field
from py_utils_common import BaseAppSettings


class ApiSettings(BaseAppSettings):
    database_url: str = Field(default="sqlite:///./local.db")


settings = (
    ApiSettings()
)  # reads APP_NAME, ENVIRONMENT, LOG_LEVEL, DEBUG, DATABASE_URL from the environment
if settings.is_production:
    ...
```

## Nx Targets & Quality Gates

```bash
uv sync --all-packages
pnpm nx run-many -t lint typecheck test -p py-utils-common
```

- `pnpm nx lint py-utils-common`: `ruff check` and `ruff format --check`
- `pnpm nx typecheck py-utils-common`: strict `pyright` verification
- `pnpm nx test py-utils-common`: `pytest --cov` (`>= 90%` coverage gate)

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-utils-common` | Pytest (`pytest --cov`) | **98.3%** | **98.3%** | **98.3%** | **98.3%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
