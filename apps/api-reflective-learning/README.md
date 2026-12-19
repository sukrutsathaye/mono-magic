# `api-reflective-learning`

FastAPI service for the Reflective Learning app (issue #87). It is the only client of the
app's database: the browser signs in with Supabase Auth and calls this API with the access
token; the API verifies the token and reads and writes Postgres directly.

- **Nx Project Name**: `api-reflective-learning`
- **Root**: `apps/api-reflective-learning`
- **Tags**: `scope:app`, `type:app`, `lang:py`, `framework:fastapi`

## Endpoints

Every `/api/v1` route needs `Authorization: Bearer <Supabase access token>`. Errors share
one body: `{"code": "NOT_FOUND", "message": "...", "retryable": false}`. JSON is camelCase
to match `ts-reflective-api`.

| Method & path | Who | Does |
| --- | --- | --- |
| `GET /healthz` | anyone | liveness |
| `GET /api/v1/me` | signed in | user id, email, display name, roles |
| `GET /api/v1/topics?limit&offset&cursor&search&status&sortBy&sortDir` | signed in | `Page<TopicSummary>` |
| `GET /api/v1/topics/{topicId}/chapters?page&pageSize` | signed in | one chapter of paragraphs |
| `GET /api/v1/topics/{topicId}/quizzes/mcq/availability` | signed in | questions on paragraphs up to `maxParagraphIndex`, and how many are unseen |
| `POST /api/v1/topics/{topicId}/quizzes/mcq` | signed in | random-order quiz of unseen questions up to `maxParagraphIndex` (all of them unless `count` is set), answers hidden; questions from your submitted quizzes never repeat |
| `POST /api/v1/quizzes/mcq/{sessionId}/submit` | quiz owner | grades once; unanswered counts as wrong; each evaluation carries its `paragraphIndex` |
| `GET /api/v1/progress` | signed in | your progress in every topic you started |
| `GET /api/v1/topics/{topicId}/progress` | signed in | chapters completed, quizzes taken and overall score |
| `PUT /api/v1/topics/{topicId}/progress/chapters/{chapterIndex}` | signed in | marks a chapter completed (idempotent) |
| `GET /api/v1/topics/{topicId}/subjective-questions` | signed in | students: approved questions (or generated ones until a teacher approves any); teachers: all |
| `POST /api/v1/subjective-questions/{questionId}/grade` | signed in | semantic similarity band and feedback |
| `GET /api/v1/topics/{topicId}/curation/keywords` | teacher, admin | keywords, most frequent first |
| `PATCH /api/v1/topics/{topicId}/curation/keywords/{keywordId}` | teacher, admin | approve or reject |
| `PATCH /api/v1/topics/{topicId}/curation/questions/{questionId}` | teacher, admin | reword, approve or reject |
| `GET /api/v1/topics/{topicId}/debug/extractors` | teacher, admin | TF-IDF vs TextRank vs YAKE vs stored terms |
| `POST /api/v1/topics/ingest` | teacher, admin | 202; builds the topic in the background (Wikipedia, raw text, Markdown) |
| `GET /api/v1/topics/{topicId}/events` | signed in | SSE progress: `pending → scraping → extracting → generating → ready/failed` |

## OpenAPI contract

The spec is code-first and committed as [`openapi.json`](openapi.json) (OpenAPI 3.1).

- `pnpm nx run api-reflective-learning:openapi` rewrites it after an API change; the unit
  tests fail while it is stale.
- `pnpm nx run data-access-ts-reflective-api:openapi-types` regenerates the TypeScript
  types from it. `ts-reflective-api`'s typecheck then proves every response fits the
  client's DTOs and every request the client sends fits the server.
- Live docs: `/docs` (Swagger UI) and `/redoc` while the API runs.

The SSE progress broker is in-process, so run one API replica (or move it to Postgres
`LISTEN/NOTIFY` before scaling out). `useLlm` is accepted but questions currently come
from the offline generator.

## Architecture

| Module | Role |
| --- | --- |
| `settings.py` | `REFLECTIVE_*` environment settings (`.env.example`); JWKS URL and issuer derive from `REFLECTIVE_SUPABASE_URL`. |
| `auth.py` | `CurrentUser` / `TeacherUser` dependencies over `SupabaseJwtVerifier`. |
| `store.py` | One `DataRepository` per table: `PostgresJsonRepository` in production, in-memory SQLite in unit tests. |
| `main.py` | Lifespan singletons. `build_grader` grades subjective answers with a real Hugging Face sentence model (`REFLECTIVE_EMBEDDING_MODEL`, default `sentence-transformers/all-MiniLM-L6-v2`) through `fastembed`; the model downloads once and loads at startup, so a missing model fails the deploy, not the first answer. `REFLECTIVE_EMBEDDING_BACKEND=hash` swaps in the offline word-overlap stand-in the unit tests use. |
| `content.py` | Paragraphs → keywords → MCQ and subjective questions through a `ContentPipeline`, with no LLM or API key. `semantic_pipeline` (default, `REFLECTIVE_CONTENT_PIPELINE=semantic`) ranks spaCy noun phrases with the grading model and builds non-repeating, topic-aware questions. `statistical_pipeline` (`statistical`) is the older YAKE + TextRank merge with template questions. `clear_generated_content` resets a topic's keywords and questions. With `REFLECTIVE_GEMINI_API_KEY` set, and optionally a `REFLECTIVE_FALLBACK_LLM_*` OpenAI-compatible endpoint, open questions come from one LLM call per topic. If every provider fails, for example on an exhausted free quota, the topic still gets the local open questions and ingestion never fails because of the LLM. |
| `seed.py` | Imports the 10 bundled legacy topics with the teacher's original curation; idempotent. `seed --refresh` regenerates keywords and questions for legacy topics already stored, keeping paragraphs. |
| `ingestion.py` | Background ingestion jobs and the `ProgressBroker` behind the SSE stream. |
| `openapi.py` | Writes or checks the committed `openapi.json`. |
| `errors.py` | Maps `DataAccessError` codes to HTTP statuses. |

## Database & Auth (`supabase/`)

| File | Purpose |
| --- | --- |
| `supabase/config.toml` | Local Supabase CLI stack (API on 55321, Postgres on 55322). Storage, Realtime, Edge Functions and Analytics are off. |
| `migrations/…_reflective_document_tables.sql` | Private `reflective` schema with JSONB document tables (`topics`, `paragraphs`, `keywords`, `mcq_questions`, `subjective_questions`, `quiz_sessions`, `quiz_answers`, `reading_progress`, `ingestion_jobs`) in the layout `PostgresJsonRepository` uses. |
| `migrations/…_auth_requested_role.sql` | Trigger on `auth.users` that copies the sign-up `requested_role` (`student` or `teacher`) into `app_metadata.role`; anything else becomes `student`. |
| `supabase/seed.sql` | Local-only demo accounts `admin@`, `teacher@` and `student@reflective.local`, password `password123`. |

Security model:

- The `reflective` schema is not exposed by the Data API, `anon` and `authenticated` have no
  privileges on it, and RLS is enabled with no policies. Only the API's database role reads it.
- Roles live in `app_metadata`, which users cannot edit. Admins come from the seed or a
  promotion by the service role, never from sign-up.

## Local Setup

Needs Docker only: the Supabase CLI is a pinned workspace dev dependency (`supabase`),
so `pnpm install` provides it and no global install is required. From the repo root:

```bash
pnpm nx run api-reflective-learning:emulator-up       # start the stack, apply migrations + seed.sql
pnpm nx run api-reflective-learning:emulator-status   # URLs and the CLI's local demo keys
pnpm nx run api-reflective-learning:emulator-reset    # re-apply migrations and seed.sql
pnpm nx run api-reflective-learning:emulator-down     # stop (add --no-backup to drop the data)
```

Then:

```bash
pnpm nx run api-reflective-learning:seed     # import the legacy topics into Postgres
pnpm nx serve api-reflective-learning        # http://127.0.0.1:8000/docs
```

Optional LLM open questions: create a free key in [Google AI Studio](https://aistudio.google.com/apikey) and set
`REFLECTIVE_GEMINI_API_KEY` in your gitignored `.env`. To keep LLM questions when the
Gemini quota runs out, also set `REFLECTIVE_FALLBACK_LLM_BASE_URL`,
`REFLECTIVE_FALLBACK_LLM_MODEL` and `REFLECTIVE_FALLBACK_LLM_API_KEY`. These work with any
OpenAI-compatible endpoint, such as Groq, OpenRouter or a local Ollama at
`http://localhost:11434/v1`. Free-tier limits change often, so check your project's limits
in AI Studio. Each topic uses one request.

After a change to keyword extraction or question generation, regenerate the stored legacy
topics with `pnpm nx run api-reflective-learning:seed --args="--refresh"`. Paragraphs and
reading progress are kept. Keywords and questions are rebuilt, with the fixture's curation
re-applied. Quiz sessions started before the refresh may point at questions that no longer
exist.

Sign in as `student@reflective.local` / `password123` through Supabase Auth to get a token.
The stack uses ports 55320-55329 so it can run next to the `ts-supabase` Docker stack,
which owns 54321-54323 with a different Postgres password. If `seed` reports a password
or connection error, check `docker ps` for another stack on 55322 and that
`REFLECTIVE_DATABASE_URL` (or `.env`) points at `127.0.0.1:55322`.

The first `serve` downloads the ~90 MB grading model from the Hugging Face Hub into
`FASTEMBED_CACHE_PATH` (a temp folder by default; set it to keep the model between
reboots). The spaCy `en_core_web_sm` pipeline (~12 MB) is installed with the Python
packages and also loads at startup. With both models loaded, seeding all ten topics peaks at
about 700 MB of memory. Set `REFLECTIVE_EMBEDDING_BACKEND=hash` and
`REFLECTIVE_CONTENT_PIPELINE=statistical` to work fully offline.

Run `npx` outside the repo root (or install the CLI) if pnpm's `devEngines` check blocks it.
The keys `supabase start` prints are the CLI's fixed demo keys and only work locally. Real
keys never go in git: CI uses GitHub repository secrets, and local overrides go in a
gitignored `.env`.

## Nx Targets

```bash
pnpm nx serve api-reflective-learning
pnpm nx run api-reflective-learning:seed
pnpm nx run api-reflective-learning:openapi
pnpm nx run api-reflective-learning:deploy-context   # VM deploy build context
pnpm nx lint api-reflective-learning
pnpm nx typecheck api-reflective-learning
pnpm nx test api-reflective-learning
MM_SUPABASE_URL=http://127.0.0.1:55321 pnpm nx run api-reflective-learning:test-integration
```

`test-integration` checks sign-up roles, seeded logins (tokens verified through the local
JWKS), that the Data API refuses the `reflective` schema, and the API end to end on
Postgres with real Supabase tokens: reading, a quiz round trip and an ingestion job.

## Hosting (Oracle Cloud VM + Supabase)

The live app runs this API in Docker on a single Oracle Cloud VM behind Caddy (automatic
HTTPS) against a hosted Supabase project (migrations in `supabase/migrations`, applied once
by hand; `seed.sql` demo accounts are local only). Hugging Face now charges for Docker
Spaces, so the old Space deploy was removed.

- `deploy/build-context.sh` (`deploy-context` target) assembles a self-contained context in
  `dist/deploy/api-reflective-learning`: `requirements.txt` exported from `uv.lock`, wheels of
  the workspace packages, the `Dockerfile` (port 8000, grading model baked in) and
  `deploy/vm/` `docker-compose.yml` + `Caddyfile`. The image is built on the VM, so x86 and
  ARM hosts both work.
- `deploy/vm/setup-vm.sh` is the one-time VM prep (Docker, firewall ports 80/443).
- `.github/workflows/deploy-reflective-api.yml` copies the context over SSH and runs
  `docker compose up -d --build` on pushes to `dev`/`main` that touch the API or its Python
  libs. The API is served at `https://<ip-with-dashes>.sslip.io` (or `RL_API_HOST`). It skips
  until the `RL_VM_SSH_KEY` and `RL_DATABASE_URL` secrets and the `RL_VM_HOST` variable
  exist. Optional: `GEMINI_API_KEY`, `RL_SUPABASE_JWT_SECRET`, `RL_SUPABASE_URL`.
- Run the workflow manually with `refresh_topics` ticked to regenerate stored topics' keywords and questions on the VM (`seed --refresh`), e.g. after adding `GEMINI_API_KEY`.
- With `REFLECTIVE_SEED_LEGACY_TOPICS=true` the first start on an empty database imports
  the 10 legacy topics (about a minute on CPU) and later starts skip them.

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
