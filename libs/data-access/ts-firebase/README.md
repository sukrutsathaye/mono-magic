# `@mono-magic/data-access-ts-firebase` (`libs/data-access/ts-firebase`)

> Concrete TypeScript Firebase data-access adapters implementing `@mono-magic/data-access-ts-interfaces` (`IAuthProvider`, `IDataRepository<T, ID>`, `IStorageProvider`, `IRealtimeProvider`), plus a Dockerized Firebase Local Emulator Suite for integration tests.

- **npm Package**: `@mono-magic/data-access-ts-firebase` (private workspace package, ESM)
- **Nx Project**: `data-access-ts-firebase`
- **Tags**: `scope:data-access`, `type:data-access`, `lang:ts`
- **Workspace Dependencies**: `@mono-magic/data-access-ts-interfaces`, `@mono-magic/utils-ts-core`
- **Domain Boundary**: Implements the provider contracts from `ts-interfaces` and nothing else. Must never import `libs/ui/*` or `libs/features/*`. The Firebase SDK is never imported directly: callers inject structural `*Like` client adapters, so this package has no runtime dependency on `firebase` or `firebase-admin`.

---

## Official Documentation & References

| Topic / Technology | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Firebase Docs** | [Firebase Documentation](https://firebase.google.com/docs) | Core BaaS platform (Authentication, Cloud Firestore, Cloud Storage, Realtime Database). |
| **Firebase JS SDK (Modular v10+)** | [Firebase Web SDK Guide](https://firebase.google.com/docs/web/setup) | Underlying SDK wrapped behind `FirebaseServicesLike` (DIP). |
| **Firebase Local Emulator Suite** | [Emulator Suite Docs](https://firebase.google.com/docs/emulator-suite) | Local offline Auth, Firestore, Storage, and RTDB emulators for integration testing without cloud billing. |
| **Cloud Firestore Queries** | [Firestore Querying Guide](https://firebase.google.com/docs/firestore/query-data/queries) | Target constraint model translated from `QuerySpec<T>` via `buildFirestoreQueryPlan`. |

---

## Local Setup & Emulator Runbook

> **Prerequisites**: Docker with Compose v2. The emulator image (`docker/Dockerfile`) bundles Java 17 and `firebase-tools`, so nothing else is needed on the host. The `demo-mono-magic` project ID runs the suite fully offline with no Firebase account or billing.

```bash
# 1. Start the Emulator Suite container (Auth, Firestore, RTDB, Storage + Emulator UI)
pnpm nx emulator-up data-access-ts-firebase

# 2. Open the Emulator Suite UI to inspect users, documents, RTDB nodes and storage objects
open http://localhost:4000        # macOS (use xdg-open on Linux)

# 3. Point local clients at the emulators (the integration suite uses these defaults)
export FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
export FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"
export FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000"
export FIREBASE_STORAGE_EMULATOR_HOST="127.0.0.1:9199"

# 4. Run the live integration suite against the emulators
pnpm nx test-integration data-access-ts-firebase

# 5. Stop the container and remove its volumes
pnpm nx emulator-down data-access-ts-firebase
```

| Service | Local URL / Host | Environment Variable |
| :--- | :--- | :--- |
| **Emulator Suite UI (console)** | [http://localhost:4000](http://localhost:4000) | (none) |
| Cloud Firestore | `localhost:8080` ([Firestore tab](http://localhost:4000/firestore)) | `FIRESTORE_EMULATOR_HOST` |
| Realtime Database | `localhost:9000` ([Database tab](http://localhost:4000/database)) | `FIREBASE_DATABASE_EMULATOR_HOST` |
| Authentication | `localhost:9099` ([Auth tab](http://localhost:4000/auth)) | `FIREBASE_AUTH_EMULATOR_HOST` |
| Cloud Storage | `localhost:9199` ([Storage tab](http://localhost:4000/storage)) | `FIREBASE_STORAGE_EMULATOR_HOST` |

Ports come from `docker/firebase.json` and `docker/docker-compose.yml`. See [`docker/README.md`](docker/README.md) for the container details.

---

## Architecture & SOLID Compliance

- **Liskov Substitution Principle (LSP)**: Passes `runDataRepositoryContractTests`, `runAuthProviderContractTests`, and `runStorageProviderContractTests` from `@mono-magic/data-access-ts-interfaces/testing`.
- **Dependency Inversion Principle (DIP)**: Accepts any `FirebaseServicesLike` bundle (`auth`, `firestore`, `storage`, `realtime`) via constructor injection (Firebase Web/Admin SDK adapters or `createInMemoryFirebaseServices()`).
- **Explicit Error Normalization**: Maps `auth/*`, `firestore/*`, and `storage/*` error codes to canonical `Result<T, DataAccessError>` envelopes via `normalizeFirebaseError`.
- **Query Translation**: Maps vendor-agnostic `QuerySpec<T>` (`eq`, `neq`, `in`, `gt`, `gte`, `lt`, `lte`, `contains`, `sort`, `limit`, `offset`, `cursor`) to Firestore query constraints via `buildFirestoreQueryPlan` and `applyQueryPlanToFirestore`.

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `firebase-auth.provider` | `FirebaseAuthProvider` | `class` | `IAuthProvider`: `signInWithEmail`, `signUpWithEmail`, `signInWithOAuth` (plus `signInWithGoogle` / `signInWithGitHub`), `signOut`, `getCurrentSession`, `refreshToken`, `verifyToken`, `onAuthStateChanged` |
| `firebase-firestore.repository` | `FirebaseFirestoreRepository<T, ID>` | `class` | `IDataRepository`: `findById`, `findMany(QuerySpec)`, `create`, `update`, `delete` and `transaction` over one collection |
| `firebase-storage.provider` | `FirebaseStorageProvider` | `class` | `IStorageProvider` over Cloud Storage (`upload`, `download`, `getSignedUrl`, `delete`, `list`) |
| `firebase-realtime.provider` | `FirebaseRealtimeProvider` | `class` | `IRealtimeProvider` over the Realtime Database (`publish`, `subscribe`, `presence`) |
| `firebase-query-mapper` | `FirestoreQueryPlan<T>`, `buildFirestoreQueryPlan`, `applyQueryPlanToFirestore` | `interface` / `function` | Translates a vendor-agnostic `QuerySpec<T>` into Firestore `where` / `orderBy` / `limit` constraints |
| `firebase-error` | `normalizeFirebaseError` | `function` | Maps `auth/*`, `firestore/*` and `storage/*` codes to a canonical `DataAccessError` |
| `firebase-sdk-client` | `createFirebaseSdkServices`, `FirebaseSdkServicesOptions`, `FirebaseEmulatorHosts`, `parseEmulatorHost`, `createSdkAuthClient`, `createSdkFirestoreClient`, `createSdkStorageClient`, `createSdkRealtimeClient` | `function` / `interface` | Binds the official modular Firebase JS SDK (`firebase`, optional peer dependency) to `FirebaseServicesLike`, optionally pointed at the Local Emulator Suite. Realtime channels are append-only RTDB lists; Firestore `offset` is emulated by over-fetching |
| `firebase-memory-client` | `createInMemoryFirebaseServices` | `function` | Dependency-free in-memory `FirebaseServicesLike` for unit tests and Storybook |
| `firebase-types` | `FirebaseServicesLike`, `FirebaseAuthClientLike`, `FirestoreClientLike`, `FirebaseStorageClientLike`, `FirebaseRealtimeClientLike`, `FirestoreWhereOp`, and the `*SnapshotLike` / `*RefLike` / `*UserLike` shapes | `interface` / `type` | Structural client contracts the providers depend on (DIP seam for the Web or Admin SDK) |

## Usage Examples

### 1. Repository with `Result` Error Handling

```ts
import { createInMemoryFirebaseServices, FirebaseFirestoreRepository } from '@mono-magic/data-access-ts-firebase';

interface JournalEntry {
  readonly id: string;
  readonly title: string;
  readonly mood: number;
}

const services = createInMemoryFirebaseServices(); // or an adapter over the Firebase Web / Admin SDK
const entries = new FirebaseFirestoreRepository<JournalEntry, string>(services, 'journal_entries');

const created = await entries.create({ title: 'First entry', mood: 4 });
if (!created.ok) throw created.error; // DataAccessError with canonical code, e.g. CONFLICT

const page = await entries.findMany({
  filters: [{ field: 'mood', operator: 'gte', value: 3 }],
  sort: [{ field: 'mood', direction: 'desc' }],
  limit: 20,
});
if (page.ok) console.log(page.value.items, page.value.hasMore);
```

### 2. Auth Provider behind the Contract Interface

```ts
import type { IAuthProvider } from '@mono-magic/data-access-ts-interfaces';
import { FirebaseAuthProvider } from '@mono-magic/data-access-ts-firebase';

const auth: IAuthProvider = new FirebaseAuthProvider(services);
const session = await auth.signInWithEmail({ email: 'demo@mono-magic.local', password: 'Password123!' });
if (!session.ok && session.error.code === 'UNAUTHORIZED') {
  // wrong credentials, mapped from auth/wrong-password or auth/invalid-credential
}
```

### 3. Real Firebase SDK (or the Emulator Suite)

```ts
import { initializeApp } from 'firebase/app';
import { createFirebaseSdkServices, FirebaseAuthProvider } from '@mono-magic/data-access-ts-firebase';

const app = initializeApp({ projectId: 'demo-mono-magic', apiKey: 'demo-api-key' });
const services = createFirebaseSdkServices(app, {
  emulators: { auth: '127.0.0.1:9099', firestore: '127.0.0.1:8080', storage: '127.0.0.1:9199', database: '127.0.0.1:9000' },
  // Server code passes firebase-admin's verifier; on the client only the signed-in user's own token verifies.
  // verifyIdToken: (token) => getAdminAuth().verifyIdToken(token),
});
const auth = new FirebaseAuthProvider(services);
```

`pnpm nx test-integration data-access-ts-firebase` runs the shared contract suites through this binding against the emulators.

### 4. Contract Compliance in Tests

```ts
import { runDataRepositoryContractTests, type ContractTestEntity } from '@mono-magic/data-access-ts-interfaces/testing';

runDataRepositoryContractTests(async () =>
  new FirebaseFirestoreRepository<ContractTestEntity, string>(createInMemoryFirebaseServices(), 'contract_entities'),
);
```

## Nx Targets

```bash
pnpm nx lint data-access-ts-firebase
pnpm nx typecheck data-access-ts-firebase
pnpm nx test data-access-ts-firebase
pnpm nx emulator-up data-access-ts-firebase
pnpm nx test-integration data-access-ts-firebase
pnpm nx emulator-down data-access-ts-firebase
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `data-access-ts-firebase` | Vitest V8 + Contract Compliance Suite | **93.7%** | **93.7%** | **99.3%** | **82.9%** | `>= 80%` | Passing |
<!-- COVERAGE_TABLE_END -->
