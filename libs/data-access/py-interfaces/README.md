# `py-data-access-interfaces` (`libs/data-access/py-interfaces`)

> Framework- and vendor-agnostic Python data-access contracts: immutable Pydantic v2 DTOs, SOLID `Protocol` / `ABC` traits (auth, repository, storage, realtime, payments, Reflective Learning), Protobuf boundary codecs, and reusable `pytest` contract compliance suites for `mono-magic`.

- **Python Package**: `py-data-access-interfaces` (import path `py_data_access_interfaces`, PEP 561 `py.typed`, `requires-python >= 3.12`)
- **Runtime Dependencies**: `pydantic >= 2.10`, `py-proto-contracts` (workspace, generated `*_pb2` modules)

## Architecture & Boundaries

- **Nx Project**: `py-data-access-interfaces`
- **Tags**: `scope:data-access`, `type:interfaces`, `lang:py`
- **Python Package**: `py-data-access-interfaces` (import path `py_data_access_interfaces`, PEP 561 `py.typed`)
- **Dependency Inversion**: Downstream providers (`libs/data-access/py-*`) and FastAPI microservices (`apps/api-*`) link this workspace package via `[tool.uv.sources]` and depend exclusively on these contracts and `Result` / `DataAccessError` envelopes rather than vendor-specific exceptions.
- **Domain Boundary**: Contracts only (`type:interfaces`). No vendor SDKs, model loading or I/O. Must never import a concrete provider (`py-reflective-nlp`, …) or `libs/features/*`.
- **Cross-language parity**: `ErrorCode`, `DataAccessError` and `QuerySpec` match `ts-interfaces` and the `monomagic.common.v1` proto; `py_data_access_interfaces.proto` converts between the Pydantic DTOs and the generated messages.

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **`typing.Protocol`** | [PEP 544: Structural subtyping](https://peps.python.org/pep-0544/) | Structural provider traits (`AuthProvider`, `EmbeddingBackend`, `SemanticGrader`, …) |
| **`abc`** | [Python `abc`](https://docs.python.org/3/library/abc.html) | `Base*` Template Method skeletons and opt-in social auth mixins |
| **Pydantic v2** | [Pydantic Models](https://docs.pydantic.dev/latest/concepts/models/) | Frozen DTOs with field validation |
| **Protocol Buffers (Python)** | [Python Generated Code Guide](https://protobuf.dev/reference/python/python-generated/) | `*_pb2` messages used by the `proto` codecs |
| **Bloom's Taxonomy** | [Vanderbilt CFT: Bloom's Taxonomy](https://cft.vanderbilt.edu/guides-sub-pages/blooms-taxonomy/) | `BloomLevel` on generated assessment questions |
| **pytest** | [pytest Documentation](https://docs.pytest.org/) | Contract compliance helpers in `testing` |

## Modules

- `common`: `ErrorCode`, `DataAccessError`, `Result[T, E]`, `Ok[T]`, `Err[E]`, `ok`, `err`, `is_ok`, `is_err`, `SortDirection`, `SortSpec`, `FilterOperator`, `FilterSpec`, `QuerySpec`, `PaginatedResult[T]`
- `auth`: `OAuthProvider`, `UserClaims`, `AuthSession`, `AuthProvider`, `BaseAuthProvider`
- `repository`: `DataRepository[TEntity, TId]`, `BaseDataRepository[TEntity, TId]`
- `storage`: `StorageObjectMeta`, `SignedUrlResponse`, `StorageProvider`, `BaseStorageProvider`
- `realtime`: `RealtimeEnvelope`, `PresenceState`, `RealtimeProvider`, `BaseRealtimeProvider`
- `payments`: `Money`, `PaymentStatus`, `PaymentIntent`, `PaymentProvider`, `BasePaymentProvider`
- `testing`: `assert_repository_contract`, `assert_auth_contract`, `assert_storage_contract`, `assert_realtime_contract`, `assert_payment_contract`

## Nx Targets & Quality Gates

Sync the `uv` workspace and run lint, typecheck, and test coverage gates via Nx:

```bash
uv sync --all-packages
pnpm nx run-many -t lint typecheck test -p py-data-access-interfaces
```

Individual targets:

- `pnpm nx lint py-data-access-interfaces` — `ruff check` and `ruff format --check`
- `pnpm nx typecheck py-data-access-interfaces` — strict `pyright` verification
- `pnpm nx test py-data-access-interfaces` — `pytest --cov` (`>=80%` coverage gate)

## Usage Example

```python
from py_data_access_interfaces import DataAccessError, QuerySpec, Result, is_ok
from py_data_access_interfaces.repository import DataRepository


async def list_recent_items[T](
    repo: DataRepository[T, str],
) -> Result[list[T], DataAccessError]:
    page = await repo.find_many(QuerySpec(limit=20, offset=0))
    if is_ok(page):
        return page.map(lambda p: p.items)
    return page
```

### Contract Compliance Verification

Concrete adapter packages verify Liskov Substitution in their `pytest` suites:

```python
from py_data_access_interfaces.testing import (
    assert_auth_contract,
    assert_repository_contract,
    assert_storage_contract,
)
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-data-access-interfaces` | Pytest (`pytest --cov`) | **99.7%** | **99.7%** | **99.7%** | **99.7%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
