# `py-data-access-interfaces` (`libs/data-access/py-interfaces`)

> Framework- and vendor-agnostic Python data-access contracts: immutable Pydantic v2 DTOs, SOLID `Protocol` / `ABC` traits (auth, repository, storage, realtime, payments, caching and distributed locks, Reflective Learning), Protobuf boundary codecs, and reusable `pytest` contract compliance suites for `mono-magic`.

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

## Public API

All symbols below are re-exported from the package root unless a submodule is named.

| Module | Symbols | Kind | Description |
| :--- | :--- | :--- | :--- |
| `common` | `ErrorCode`, `DataAccessError`, `Result[T, E]`, `DataAccessResult`, `Ok[T]`, `Err[E]`, `ok`, `err`, `is_ok`, `is_err` | `StrEnum` / `BaseModel` / type / function | Canonical errors and a `Result` type with `map` |
| `common` | `QuerySpec`, `FilterSpec`, `FilterOperator`, `SortSpec`, `SortDirection`, `PaginatedResult[T]` | `BaseModel` / `StrEnum` | Vendor-agnostic filtering (`filters`), sorting (`sorts`), `limit` / `offset` / cursor pagination |
| `auth` | `AuthProvider`, `BaseAuthProvider`, `AuthSession`, `UserClaims`, `OAuthProvider` | `Protocol` / `ABC` / `BaseModel` / `StrEnum` | Email and OAuth sign-in, sessions and claims |
| `auth` | `SocialAuthProvider`, `BaseSocialAuthProvider`, `{Google,GitHub,Apple,Microsoft,Facebook,Twitter,Discord,LinkedIn,GitLab}AuthProvider`, matching `*AuthMixin` classes | `Protocol` / `ABC` mixin | Opt-in per-provider social sign-in via `sign_in_with_oauth` |
| `repository` | `DataRepository[TEntity, TId]`, `BaseDataRepository[TEntity, TId]` | `Protocol` / `ABC` | `find_by_id`, `find_many`, `create`, `update`, `delete` |
| `storage` | `StorageProvider`, `BaseStorageProvider`, `StorageObjectMeta`, `SignedUrlResponse` | `Protocol` / `ABC` / `BaseModel` | Object storage |
| `realtime` | `RealtimeProvider`, `BaseRealtimeProvider`, `RealtimeEnvelope`, `PresenceState`, `RealtimeHandler`, `UnsubscribeFn` | `Protocol` / `ABC` / `BaseModel` / type | Channels, presence and subscriptions |
| `payments` | `PaymentProvider`, `BasePaymentProvider`, `Money`, `PaymentIntent`, `PaymentStatus` | `Protocol` / `ABC` / `BaseModel` / `StrEnum` | Payment intents in minor currency units |
| `caching` | `CacheProvider`, `BaseCacheProvider`, `CacheEntry`, `CacheStats` | `Protocol` / `ABC` / `BaseModel` | Key/value cache: `get`, `set` (optional TTL), `delete`, `exists`, `get_entry`, `get_stats`, `clear` |
| `caching` | `DistributedLock`, `BaseDistributedLock`, `LockLease` | `Protocol` / `ABC` / `BaseModel` | Lease-based distributed lock: `acquire`, `renew`, `release`, `is_locked` |
| `reflective` | `SourceKind`, `IngestionStatus`, `GradeBand`, `BloomLevel` | `StrEnum` | Ingestion sources, lifecycle, grading bands, Bloom levels |
| `reflective` | `ContentSourceRequest`, `ParagraphDTO`, `KeywordDTO`, `MCQQuestionDTO`, `SubjectiveQuestionDTO`, `SubjectiveGradeResult`, `DistractorChoice`, `SmartMCQItem`, `SmartSubjectiveItem`, `ChapterQuestionBundle`, `TopicSummaryDTO` | `BaseModel` (frozen) | Reflective Learning DTOs, mirrored from `monomagic.reflective.v1` |
| `reflective` | `ContentSourceProvider`, `DocumentParserAdapter`, `EmbeddingBackend`, `SemanticGrader`, `KeywordExtractor`, `StructuredLLMClient`, `LLMQuestionGenerator` | `Protocol` | Pluggable ingestion, parsing, embedding, grading, keyword and LLM question-generation strategies |
| `proto` | `{error_code,data_access_error,filter_operator,filter_spec,sort_direction,sort_spec,query_spec}_{to,from}_proto` | function | Common contracts ↔ `monomagic.common.v1` messages |
| `proto` | `{oauth_provider,user_claims,auth_session,storage_object_meta,signed_url_response,realtime_envelope,presence_state,money,payment_status,payment_intent}_{to,from}_proto` | function | Auth, storage, realtime and payment DTOs ↔ proto |
| `proto` | `{cache_entry,lock_lease,cache_stats}_{to,from}_proto` | function | Caching DTOs ↔ `monomagic.cache.v1` |
| `proto` | `{source_kind,bloom_level,topic_summary,mcq_question,subjective_grade_result}_{to,from}_proto` | function | Reflective Learning DTOs ↔ `monomagic.reflective.v1` |
| `proto` | `roundtrip_proto_bytes` | function | Serialize any message to wire bytes and parse it back |
| `testing` | `assert_repository_contract`, `assert_auth_contract`, `assert_storage_contract`, `assert_realtime_contract`, `assert_payment_contract`, `assert_cache_contract`, `assert_distributed_lock_contract` | async function | Liskov Substitution compliance checks for concrete adapters |

## Usage Examples

### 1. Depending on a Repository Protocol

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

### 2. Contract Compliance Verification

Concrete adapter packages verify Liskov Substitution in their `pytest` suites:

```python
from py_data_access_interfaces.testing import (
    assert_auth_contract,
    assert_repository_contract,
    assert_storage_contract,
)
```

### 3. Protobuf Boundary Codecs

```python
from py_data_access_interfaces import FilterSpec, QuerySpec, SortSpec
from py_data_access_interfaces.proto import query_spec_from_proto, query_spec_to_proto

spec = QuerySpec(
    limit=20,
    sorts=[SortSpec(field="score", direction="desc")],
    filters=[FilterSpec(field="score", operator="gte", value=3)],
)
wire = query_spec_to_proto(spec).SerializeToString()  # send to a TS or Go service
assert query_spec_from_proto(type(query_spec_to_proto(spec)).FromString(wire)) == spec
```

### 4. Plugging in a Reflective Strategy

```python
from collections.abc import Sequence
from py_data_access_interfaces import EmbeddingBackend


class ConstantEmbedding:
    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        return [[1.0, 0.0] for _ in texts]


backend: EmbeddingBackend = ConstantEmbedding()  # structural typing, no inheritance needed
```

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

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-data-access-interfaces` | Pytest (`pytest --cov`) | **99.7%** | **99.7%** | **99.7%** | **99.7%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
