/**
 * Live integration tests: our Supabase providers against the local Supabase Docker stack.
 *
 * Every provider is built on the real `@supabase/supabase-js` client pointed at the
 * stack, then run through the same `run*ContractTests` suites the unit tests use with
 * the in-memory client, so a pass proves the adapters work against real GoTrue,
 * PostgREST, Storage and Realtime.
 *
 * Start the local Supabase stack first:
 *   pnpm nx emulator-up data-access-ts-supabase
 *
 * Run this suite:
 *   pnpm nx test-integration data-access-ts-supabase
 *
 * Inspect the written Auth users, Postgres rows (`public.contract_entities`),
 * and Storage objects in Supabase Studio at http://localhost:54323.
 */
import type { RealtimeEnvelope } from '@mono-magic/data-access-ts-interfaces';
import {
  expectOk,
  runAuthProviderContractTests,
  runDataRepositoryContractTests,
  runStorageProviderContractTests,
  type ContractTestEntity,
} from '@mono-magic/data-access-ts-interfaces/testing';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, describe, expect, it } from 'vitest';
import {
  SupabaseAuthProvider,
  SupabaseDataRepository,
  SupabaseRealtimeProvider,
  SupabaseStorageProvider,
  type SupabaseClientLike,
} from '../index.js';

const IS_INTEGRATION = process.env['SUPABASE_INTEGRATION'] === 'true';

const SUPABASE_URL = process.env['SUPABASE_URL'] ?? 'http://127.0.0.1:54321';
// Fixed demo keys of the local stack (docker/docker-compose.yml), not secrets.
const ANON_KEY =
  process.env['SUPABASE_ANON_KEY'] ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';
const SERVICE_ROLE_KEY =
  process.env['SUPABASE_SERVICE_ROLE_KEY'] ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const RUN_ID = Date.now().toString(36);
const BUCKET_ID = 'integration-contracts';

const clients: SupabaseClient[] = [];

/**
 * Creates a real supabase-js client for one provider (no session persistence in Node).
 */
function realClient(key: string): SupabaseClientLike {
  const client = createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    realtime: { params: { eventsPerSecond: 20 } },
  });
  clients.push(client as unknown as SupabaseClient);
  return client as unknown as SupabaseClientLike;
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

describe.runIf(IS_INTEGRATION)('Supabase providers against the local stack (live integration)', () => {
  afterAll(async () => {
    for (const client of clients) await client.removeAllChannels();
  });

  runDataRepositoryContractTests(async () =>
    new SupabaseDataRepository<ContractTestEntity, string>(
      realClient(SERVICE_ROLE_KEY),
      'contract_entities',
    ),
  );

  runAuthProviderContractTests(async () => new SupabaseAuthProvider(realClient(ANON_KEY)), {
    email: `contract-${RUN_ID}@mono-magic.local`,
  });

  runStorageProviderContractTests(async () => {
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const { error } = await admin.storage.createBucket(BUCKET_ID, { public: false });
    // Re-runs against the same stack find the bucket already there.
    if (error && !/already exists/i.test(error.message)) throw error;
    return new SupabaseStorageProvider(realClient(SERVICE_ROLE_KEY), BUCKET_ID);
  });

  describe('SupabaseRealtimeProvider', () => {
    it('delivers a broadcast from one client to a subscriber on another', { timeout: 30_000 }, async () => {
      const subscriber = new SupabaseRealtimeProvider(realClient(ANON_KEY));
      const publisher = new SupabaseRealtimeProvider(realClient(ANON_KEY));
      const channel = `contract-realtime-${RUN_ID}`;
      const received: Array<RealtimeEnvelope<{ readonly text: string }>> = [];

      const unsubscribe = expectOk(
        await subscriber.subscribe<{ readonly text: string }>(channel, (message) => {
          received.push(message);
        }),
      );

      // The subscription joins asynchronously; keep publishing until it is delivered.
      await waitFor(() => {
        void publisher.publish(channel, 'contract.ping', { text: 'hello realtime' });
        return received.length > 0;
      });

      expect(received[0]?.channel).toBe(channel);
      expect(received[0]?.event).toBe('contract.ping');
      expect(received[0]?.payload).toEqual({ text: 'hello realtime' });

      const presence = expectOk(await subscriber.presence(channel));
      expect(Array.isArray(presence)).toBe(true);

      await unsubscribe();
    });
  });
});
