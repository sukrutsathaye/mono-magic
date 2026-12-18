/**
 * Live integration tests: our Firebase providers against the local Firebase Emulator Suite.
 *
 * Every provider is built on the official modular Firebase JS SDK through
 * {@link createFirebaseSdkServices}, pointed at the emulators, then run through the
 * same `run*ContractTests` suites the unit tests use with the in-memory client. A pass
 * proves the adapters and the SDK binding work against real Auth, Firestore, Storage
 * and Realtime Database emulators.
 *
 * Start the emulators first:
 *   pnpm nx emulator-up data-access-ts-firebase
 *
 * Run this suite:
 *   pnpm nx test-integration data-access-ts-firebase
 *
 * Inspect the written Auth users, Firestore documents, RTDB nodes, and Storage
 * objects in the Emulator Suite UI at http://localhost:4000.
 */
import type { RealtimeEnvelope } from '@mono-magic/data-access-ts-interfaces';
import {
  expectOk,
  runAuthProviderContractTests,
  runDataRepositoryContractTests,
  runStorageProviderContractTests,
  type ContractTestEntity,
} from '@mono-magic/data-access-ts-interfaces/testing';
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import { afterAll, describe, expect, it } from 'vitest';
import {
  createFirebaseSdkServices,
  FirebaseAuthProvider,
  FirebaseFirestoreRepository,
  FirebaseRealtimeProvider,
  FirebaseStorageProvider,
  type FirebaseServicesLike,
} from '../index.js';

const IS_INTEGRATION = process.env['FIREBASE_INTEGRATION'] === 'true';

const PROJECT_ID = process.env['FIREBASE_PROJECT'] ?? 'demo-mono-magic';
const EMULATORS = {
  auth: process.env['FIREBASE_AUTH_EMULATOR_HOST'] ?? '127.0.0.1:9099',
  firestore: process.env['FIRESTORE_EMULATOR_HOST'] ?? '127.0.0.1:8080',
  database: process.env['FIREBASE_DATABASE_EMULATOR_HOST'] ?? '127.0.0.1:9000',
  storage: process.env['FIREBASE_STORAGE_EMULATOR_HOST'] ?? '127.0.0.1:9199',
};

const RUN_ID = Date.now().toString(36);
const apps: FirebaseApp[] = [];

/**
 * A fresh Firebase app (own auth state) wired to the emulators through the SDK binding.
 */
function sdkServices(): FirebaseServicesLike {
  const app = initializeApp(
    {
      projectId: PROJECT_ID,
      // `demo-*` projects need no real credentials; the SDK only requires the fields.
      apiKey: 'demo-api-key',
      storageBucket: `${PROJECT_ID}.appspot.com`,
      databaseURL: `http://${EMULATORS.database}?ns=${PROJECT_ID}`,
    },
    `integration-${RUN_ID}-${apps.length}`,
  );
  apps.push(app);
  return createFirebaseSdkServices(app, { emulators: EMULATORS });
}

/**
 * Polls `predicate` until it holds or `timeoutMs` passes (realtime delivery is async).
 */
async function waitFor(predicate: () => boolean, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`Condition not met within ${timeoutMs} ms`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

describe.runIf(IS_INTEGRATION)('Firebase providers against the Emulator Suite (live integration)', () => {
  afterAll(async () => {
    await Promise.all(apps.map((app) => deleteApp(app)));
  });

  runDataRepositoryContractTests(async () =>
    new FirebaseFirestoreRepository<ContractTestEntity, string>(
      sdkServices(),
      `contract_entities_${RUN_ID}`,
    ),
  );

  runAuthProviderContractTests(async () => new FirebaseAuthProvider(sdkServices()), {
    email: `contract-${RUN_ID}@mono-magic.local`,
  });

  runStorageProviderContractTests(async () => new FirebaseStorageProvider(sdkServices()));

  describe('FirebaseRealtimeProvider', () => {
    it('delivers an event from one client to a subscriber on another', { timeout: 30_000 }, async () => {
      const subscriber = new FirebaseRealtimeProvider(sdkServices());
      const publisher = new FirebaseRealtimeProvider(sdkServices());
      const channel = `contract-realtime-${RUN_ID}`;
      const received: Array<RealtimeEnvelope<{ readonly text: string }>> = [];

      const unsubscribe = expectOk(
        await subscriber.subscribe<{ readonly text: string }>(channel, (message) => {
          received.push(message);
        }),
      );

      expectOk(await publisher.publish(channel, 'contract.ping', { text: 'hello realtime' }));
      await waitFor(() => received.length > 0);

      expect(received[0]?.channel).toBe(channel);
      expect(received[0]?.event).toBe('contract.ping');
      expect(received[0]?.payload).toEqual({ text: 'hello realtime' });

      const presence = expectOk(await subscriber.presence(channel));
      expect(Array.isArray(presence)).toBe(true);

      await unsubscribe();
      expectOk(await publisher.publish(channel, 'contract.ping', { text: 'after unsubscribe' }));
      await new Promise((resolve) => setTimeout(resolve, 500));
      expect(received).toHaveLength(1);
    });
  });
});
