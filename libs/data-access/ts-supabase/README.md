# `@mono-magic/data-access-ts-supabase` (`libs/data-access/ts-supabase`)

> Concrete TypeScript Supabase data-access adapters implementing `@mono-magic/data-access-ts-interfaces` (`IAuthProvider`, `IDataRepository<T, ID>`, `IStorageProvider`, `IRealtimeProvider`), plus a self-hosted local Supabase Docker stack (Postgres, GoTrue, PostgREST, Storage, Realtime, Studio) for integration tests.

- **npm Package**: `@mono-magic/data-access-ts-supabase` (private workspace package, ESM)
- **Nx Project**: `data-access-ts-supabase`
- **Tags**: `scope:data-access`, `type:data-access`, `lang:ts`
- **Workspace Dependencies**: `@mono-magic/data-access-ts-interfaces`, `@mono-magic/utils-ts-core`
- **Domain Boundary**: Implements the provider contracts from `ts-interfaces` and nothing else. Must never import `libs/ui/*` or `libs/features/*`. `@supabase/supabase-js` is not imported directly: callers inject a structural `SupabaseClientLike`, so the package has no runtime dependency on the SDK.

---

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Supabase Docs** | [Supabase Documentation](https://supabase.com/docs) | Core BaaS platform (Postgres, GoTrue Auth, PostgREST, Storage, Realtime). |
| **Supabase JS SDK** | [`@supabase/supabase-js` Reference](https://supabase.com/docs/reference/javascript/introduction) | Underlying typed client injected via `SupabaseClientLike` (DIP). |
| **Supabase Self-Hosting with Docker** | [Self-Hosting with Docker](https://supabase.com/docs/guides/self-hosting/docker) | The local stack in `docker/` follows the self-hosted service layout (Postgres, GoTrue, PostgREST, Storage, Realtime, Kong, Studio). |
| **PostgreSQL Row-Level Security** | [PostgreSQL RLS Docs](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) | Enforces tenant- and user-scoped data isolation directly inside Postgres. |
| **PostgREST** | [PostgREST Filter Syntax](https://docs.postgrest.org/en/stable/references/api/tables_views.html) | Target query syntax mapped from vendor-agnostic `QuerySpec<T>` via `applyQuerySpecToPostgrest`. |

---

## Local Setup & Docker Runbook

> **Prerequisites**: Docker with Compose v2. The stack in `docker/docker-compose.yml` uses fixed demo keys, so no Supabase account or CLI is needed.

```bash
# 1. Start the local stack (Postgres, GoTrue, PostgREST, Storage, Realtime, Kong gateway, Studio)
pnpm nx emulator-up data-access-ts-supabase

# 2. Open Supabase Studio to browse tables, auth users and storage buckets
open http://localhost:54323        # macOS (use xdg-open on Linux)

# 3. Point clients at the gateway (the integration suite uses these defaults)
export SUPABASE_URL="http://127.0.0.1:54321"
export SUPABASE_ANON_KEY="<anon key from docker/README.md>"

# 4. Run the live integration suite against the stack: our providers on the real
#    @supabase/supabase-js client go through the shared run*ContractTests suites
#    (repository, auth, storage) plus a cross-client Realtime broadcast test
pnpm nx test-integration data-access-ts-supabase

# 5. Stop the containers and remove their volumes
pnpm nx emulator-down data-access-ts-supabase
```

| Service | Local URL / Port | Notes |
| :--- | :--- | :--- |
| **Supabase Studio (console)** | [http://localhost:54323](http://localhost:54323) | Table editor, SQL editor, auth users and storage, backed by `postgres-meta` |
| API Gateway (Kong) | [http://localhost:54321](http://localhost:54321) | Single entrypoint for `/auth/v1`, `/rest/v1`, `/storage/v1`, `/realtime/v1` |
| Postgres 15 | `localhost:54322` | `postgres` / `local-postgres-password`, seeded by `docker/init.sql` |

Ports come from `docker/docker-compose.yml`. The anon and service-role keys, and the internal service ports, are listed in [`docker/README.md`](docker/README.md).

---

## Architecture & SOLID Compliance

- **Liskov Substitution Principle (LSP)**: Passes `runDataRepositoryContractTests`, `runAuthProviderContractTests`, and `runStorageProviderContractTests` from `@mono-magic/data-access-ts-interfaces/testing`.
- **Dependency Inversion Principle (DIP)**: Accepts any `@supabase/supabase-js`-compatible `SupabaseClientLike` instance via constructor injection (real client or `createInMemorySupabaseClient()`).
- **Explicit Error Normalization**: Maps PostgREST, GoTrue, Storage, and Realtime errors to canonical `Result<T, DataAccessError>` envelopes via `normalizeSupabaseError`.
- **Query Translation**: Maps vendor-agnostic `QuerySpec<T>` (`eq`, `neq`, `in`, `gt`, `gte`, `lt`, `lte`, `contains`, `sort`, `limit`, `offset`, `cursor`) to PostgREST filter builders via `applyQuerySpecToPostgrest`.

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `supabase-auth.provider` | `SupabaseAuthProvider` | `class` | `IAuthProvider` over GoTrue: `signInWithEmail`, `signUpWithEmail`, `signInWithOAuth` (plus `signInWithGoogle` / `signInWithGitHub`), `signOut`, `getCurrentSession`, `refreshToken`, `verifyToken`, `onAuthStateChanged` |
| `supabase-data.repository` | `SupabaseDataRepository<T, ID>`, `SupabaseRepositoryOptions` | `class` / `interface` | `IDataRepository` over one PostgREST table (`tableName`, optional `idColumn`, default `id`) |
| `supabase-storage.provider` | `SupabaseStorageProvider` | `class` | `IStorageProvider` over one bucket (default `default`): `upload`, `download`, `getSignedUrl`, `delete`, `list` |
| `supabase-realtime.provider` | `SupabaseRealtimeProvider` | `class` | `IRealtimeProvider` over Realtime channels: `publish`, `subscribe`, `presence` |
| `supabase-query-mapper` | `PostgrestQueryPlan<T>`, `buildPostgrestQueryPlan`, `applyPostgrestFilter`, `applyQuerySpecToPostgrest` | `interface` / `function` | Translates a vendor-agnostic `QuerySpec<T>` into PostgREST filter, order and range calls |
| `supabase-error` | `normalizeSupabaseError` | `function` | Maps PostgREST, GoTrue, Storage and Realtime errors to a canonical `DataAccessError` |
| `supabase-memory-client` | `createInMemorySupabaseClient` | `function` | Dependency-free in-memory `SupabaseClientLike` for unit tests and Storybook |
| `supabase-types` | `SupabaseClientLike`, `SupabaseAuthClientLike`, `SupabaseQueryBuilderLike`, `SupabaseStorageBucketLike`, `SupabaseRealtimeChannelLike`, and the user, session, error and response shapes | `interface` | Structural client contracts the providers depend on (DIP seam for `@supabase/supabase-js`) |

## Usage Examples

### 1. Repository with `Result` Error Handling

```ts
import { createInMemorySupabaseClient, SupabaseDataRepository } from '@mono-magic/data-access-ts-supabase';

interface JournalEntry {
  readonly id: string;
  readonly title: string;
  readonly mood: number;
}

const client = createInMemorySupabaseClient(); // or a @supabase/supabase-js client pointed at SUPABASE_URL
const entries = new SupabaseDataRepository<JournalEntry, string>(client, { tableName: 'journal_entries' });

const page = await entries.findMany({
  filters: [{ field: 'mood', operator: 'gte', value: 3 }],
  sort: [{ field: 'mood', direction: 'desc' }],
  limit: 20,
});
if (!page.ok) {
  console.error(page.error.code, page.error.message); // canonical DataAccessError code, e.g. NOT_FOUND
}
```

### 2. Storage and Realtime

```ts
import { SupabaseRealtimeProvider, SupabaseStorageProvider } from '@mono-magic/data-access-ts-supabase';

const avatars = new SupabaseStorageProvider(client, 'avatars');
const uploaded = await avatars.upload('user-42.png', pngBytes, { contentType: 'image/png' });

const realtime = new SupabaseRealtimeProvider(client);
const sub = await realtime.subscribe<{ text: string }>('journal', (message) => console.log(message));
await realtime.publish('journal', 'entry-created', { text: 'Hello' });
if (sub.ok) await sub.value(); // unsubscribe
```

### 3. Contract Compliance in Tests

```ts
import { runDataRepositoryContractTests, type ContractTestEntity } from '@mono-magic/data-access-ts-interfaces/testing';

runDataRepositoryContractTests(async () =>
  new SupabaseDataRepository<ContractTestEntity, string>(createInMemorySupabaseClient(), 'contract_entities'),
);
```

## Nx Targets

```bash
pnpm nx lint data-access-ts-supabase
pnpm nx typecheck data-access-ts-supabase
pnpm nx test data-access-ts-supabase
pnpm nx emulator-up data-access-ts-supabase
pnpm nx test-integration data-access-ts-supabase
pnpm nx emulator-down data-access-ts-supabase
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `data-access-ts-supabase` | Vitest V8 + Contract Compliance Suite | **95.1%** | **95.0%** | **99.0%** | **82.0%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
