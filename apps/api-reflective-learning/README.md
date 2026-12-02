# `api-reflective-learning`

FastAPI service for the Reflective Learning app (issue #87). It is the only client of the
app's database: the browser signs in with Supabase Auth and calls this API with the access
token; the API verifies the token and reads and writes Postgres directly.

- **Nx Project Name**: `api-reflective-learning`
- **Root**: `apps/api-reflective-learning`
- **Tags**: `scope:app`, `type:app`, `lang:py`, `framework:fastapi`

> Status: core and read endpoints. Quizzes, grading, curation writes, ingestion and the
> committed OpenAPI spec arrive in the next PR.

## Endpoints

Every `/api/v1` route needs `Authorization: Bearer <Supabase access token>`. Errors share
one body: `{"code": "NOT_FOUND", "message": "...", "retryable": false}`.

| Method & path | Who | Returns |
| --- | --- | --- |
| `GET /healthz` | anyone | liveness |
| `GET /api/v1/me` | signed in | user id, email, display name, roles |
| `GET /api/v1/topics?limit&offset&cursor&search&status&sortBy&sortDir` | signed in | `Page<TopicSummary>` |
| `GET /api/v1/topics/{topicId}/chapters?page&pageSize` | signed in | one chapter of paragraphs |
| `GET /api/v1/topics/{topicId}/subjective-questions` | signed in | students: approved questions (or generated ones until a teacher approves any); teachers: all |
| `GET /api/v1/topics/{topicId}/curation/keywords` | teacher, admin | keywords, most frequent first |

JSON is camelCase to match `ts-reflective-api`. FastAPI serves the live schema at
`/openapi.json` and docs at `/docs`.

## Architecture

| Module | Role |
| --- | --- |
| `settings.py` | `REFLECTIVE_*` environment settings (`.env.example`); JWKS URL and issuer derive from `REFLECTIVE_SUPABASE_URL`. |
| `auth.py` | `CurrentUser` / `TeacherUser` dependencies over `SupabaseJwtVerifier`. |
| `store.py` | One `DataRepository` per table: `PostgresJsonRepository` in production, in-memory SQLite in unit tests. |
| `content.py` | Paragraphs → keywords (`HybridKeywordExtractor`) → MCQ and subjective questions (deterministic `TemplateLLMQuestionGenerator`; no LLM or API key). |
| `seed.py` | Imports the 10 bundled legacy topics with the teacher's original curation; idempotent. |
| `errors.py` | Maps `DataAccessError` codes to HTTP statuses. |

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

Then, from the repo root:

```bash
pnpm nx run api-reflective-learning:seed     # import the legacy topics into Postgres
pnpm nx serve api-reflective-learning        # http://127.0.0.1:8000/docs
```

Sign in as `student@reflective.local` / `password123` through Supabase Auth to get a token.
Run `npx` outside the repo root (or install the CLI) if pnpm's `devEngines` check blocks it.
The keys `supabase start` prints are the CLI's fixed demo keys and only work locally. Real
keys never go in git: CI uses GitHub repository secrets, and local overrides go in a
gitignored `.env`.

## Nx Targets

```bash
pnpm nx serve api-reflective-learning
pnpm nx run api-reflective-learning:seed
pnpm nx lint api-reflective-learning
pnpm nx typecheck api-reflective-learning
pnpm nx test api-reflective-learning
MM_SUPABASE_URL=http://127.0.0.1:54321 pnpm nx run api-reflective-learning:test-integration
```

`test-integration` checks sign-up roles, seeded logins (tokens verified through the local
JWKS), that the Data API refuses the `reflective` schema, and the API end to end on
Postgres with real Supabase tokens.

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
