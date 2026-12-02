# `api-reflective-learning`

FastAPI service for the Reflective Learning app (issue #87). It is the only client of the
app's database: the browser signs in with Supabase Auth and calls this API with the access
token; the API verifies the token and reads and writes Postgres directly.

- **Nx Project Name**: `api-reflective-learning`
- **Root**: `apps/api-reflective-learning`
- **Tags**: `scope:app`, `type:app`, `lang:py`, `framework:fastapi`

> Status: data foundation only. The endpoints, committed OpenAPI 3.1 spec and settings
> arrive in the next PR; today the service exposes `GET /healthz`.

## Database & Auth (`supabase/`)

| File | Purpose |
| --- | --- |
| `supabase/config.toml` | Local Supabase CLI stack (API on 54321, Postgres on 54322). Storage, Realtime, Edge Functions and Analytics are off. |
| `migrations/…_reflective_document_tables.sql` | Private `reflective` schema with JSONB document tables (`topics`, `paragraphs`, `keywords`, `mcq_questions`, `subjective_questions`, `quiz_sessions`, `quiz_answers`, `reading_progress`, `ingestion_jobs`) in the layout `PostgresJsonRepository` uses. |
| `migrations/…_auth_requested_role.sql` | Trigger on `auth.users` that copies the sign-up `requested_role` (`student` or `teacher`) into `app_metadata.role`; anything else becomes `student`. |
| `supabase/seed.sql` | Local-only demo accounts `admin@`, `teacher@` and `student@reflective.local`, password `password123`. |

Security model:

- The `reflective` schema is not exposed by the Data API, `anon` and `authenticated` have no
  privileges on it, and RLS is enabled with no policies. Only the API's database role reads it.
- Roles live in `app_metadata`, which users cannot edit. Admins come from the seed or a
  promotion by the service role, never from sign-up.

## Local Setup

```bash
cd apps/api-reflective-learning
npx supabase@2 start -x studio,imgproxy,mailpit,vector,logflare,supavisor,postgres-meta,storage-api,realtime,edge-runtime
npx supabase@2 db reset   # re-apply migrations and seed
npx supabase@2 stop
```

Run `npx` outside the repo root (or install the CLI) if pnpm's `devEngines` check blocks it.
The keys `supabase start` prints are the CLI's fixed demo keys and only work locally. Real
keys never go in git: CI uses GitHub repository secrets, and local overrides go in a
gitignored `.env`.

## Nx Targets

```bash
pnpm nx serve api-reflective-learning
pnpm nx lint api-reflective-learning
pnpm nx typecheck api-reflective-learning
pnpm nx test api-reflective-learning
MM_SUPABASE_URL=http://127.0.0.1:54321 pnpm nx run api-reflective-learning:test-integration
```

`test-integration` checks sign-up roles, seeded logins (tokens verified through the local
JWKS) and that the Data API refuses the `reflective` schema.

## Official Documentation

- [FastAPI Lifespan Events](https://fastapi.tiangolo.com/advanced/events/)
- [Supabase local development](https://supabase.com/docs/guides/local-development) and [database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [Supabase: managing user data and triggers](https://supabase.com/docs/guides/auth/managing-user-data)
- [uv Workspaces](https://docs.astral.sh/uv/concepts/projects/workspaces/)

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `api-reflective-learning` | Pytest (`pytest --cov`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
