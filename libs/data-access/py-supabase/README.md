# `py-data-access-supabase`

Supabase provider for Python: Supabase Auth JWT verification and an async Postgres JSONB
document repository that implements the shared `DataRepository` contract.

- **Nx Project Name**: `py-data-access-supabase`
- **Root**: `libs/data-access/py-supabase`
- **Tags**: `scope:data-access`, `type:data-access`, `lang:py`, `provider:supabase`

## Architecture

| Piece | What it does |
| --- | --- |
| `PostgresJsonRepository[TEntity, TId]` | Stores each Pydantic entity as one `jsonb` row (`seq`, `id`, `data`, `created_at`, `updated_at`) over an `asyncpg` pool. Passes `assert_repository_contract` from `py-data-access-interfaces`. |
| `build_where_clause` | Turns portable `FilterSpec`s into SQL. Field names travel as bind parameters (`data -> $n::text`), so caller-supplied field names cannot inject SQL. |
| `document_table_ddl` | Idempotent DDL for a document table, with row level security enabled. |
| `SupabaseJwtVerifier` | Checks signature, expiry, audience and issuer, then maps the payload to `UserClaims`. Asymmetric keys (ES256/RS256/EdDSA) via the project JWKS, or HS256 with a shared secret. |
| `claims_from_payload` | Reads roles from `app_metadata` only. `user_metadata` is user-editable and never trusted for authorization. |

Errors come back as `Result` values: unique violations map to `CONFLICT`, missing rows to
`NOT_FOUND`, invalid patches to `VALIDATION`, timeouts to `TIMEOUT`, connection failures to
`UNAVAILABLE` (retryable), and bad tokens to `UNAUTHORIZED`.

## Official Documentation

- [Supabase Auth JWTs](https://supabase.com/docs/guides/auth/jwts) and [JWT signing keys](https://supabase.com/docs/guides/auth/signing-keys)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [asyncpg](https://magicstack.github.io/asyncpg/current/) and [PostgreSQL JSONB operators](https://www.postgresql.org/docs/current/functions-json.html)
- [PyJWT](https://pyjwt.readthedocs.io/en/stable/)

## Usage

```python
import asyncpg
from py_data_access_supabase import PostgresJsonRepository, SupabaseJwtVerifier

pool = await asyncpg.create_pool(database_url)
topics = PostgresJsonRepository[Topic, str](
    Topic, table_name="topics", schema="reflective", pool=pool
)
created = await topics.create(Topic(id="t1", title="Photosynthesis"))

verifier = SupabaseJwtVerifier(
    jwks_url="http://127.0.0.1:54321/auth/v1/.well-known/jwks.json",
    issuer="http://127.0.0.1:54321/auth/v1",
)
claims = await verifier.verify_token(bearer_token)  # Ok(UserClaims(roles=["teacher"], ...))
```

## Local Setup & Integration Tests

The integration suite needs a Postgres database and is skipped without `MM_TEST_DATABASE_URL`.
Either start the Reflective Learning Supabase stack (`supabase start` in
`apps/api-reflective-learning`, database on port 54322) or a plain container:

```bash
docker run -d --name mm-pg -e POSTGRES_PASSWORD=postgres -p 54329:5432 postgres:15-alpine
MM_TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54329/postgres \
  pnpm nx run py-data-access-supabase:test-integration
```

CI runs it in the `Integration · reflective-learning` job of `.github/workflows/integration.yml`.

## Nx Targets

```bash
pnpm nx lint py-data-access-supabase
pnpm nx typecheck py-data-access-supabase
pnpm nx test py-data-access-supabase
pnpm nx run py-data-access-supabase:test-integration
```

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `py-data-access-supabase` | Pytest (`pytest --cov`) | **97.3%** | **97.3%** | **97.3%** | **97.3%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
