import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: Array<[string, ...unknown[]]> = [];
const record =
  (name: string, result?: (...args: unknown[]) => unknown) =>
  (...args: unknown[]) => {
    calls.push([name, ...args]);
    return result ? result(...args) : undefined;
  };

const fakeUser = {
  uid: 'u1',
  email: 'a@b.c',
  displayName: 'Ada',
  refreshToken: 'refresh-1',
  getIdToken: vi.fn(async () => 'token-1'),
  getIdTokenResult: vi.fn(async () => ({
    token: 'token-2',
    expirationTime: new Date(Date.now() + 3_600_000).toUTCString(),
    claims: { roles: ['teacher'], tier: 'pro' },
  })),
};
const authState = { currentUser: null as typeof fakeUser | null };

vi.mock('firebase/auth', () => ({
  getAuth: () => authState,
  connectAuthEmulator: record('connectAuthEmulator'),
  signInWithEmailAndPassword: vi.fn(async () => {
    authState.currentUser = fakeUser;
    return { user: fakeUser };
  }),
  createUserWithEmailAndPassword: vi.fn(async () => {
    authState.currentUser = fakeUser;
    return { user: fakeUser };
  }),
  updateProfile: record('updateProfile', async () => undefined),
  signOut: vi.fn(async () => {
    authState.currentUser = null;
  }),
  onAuthStateChanged: (_auth: unknown, cb: (user: unknown) => void) => {
    cb(authState.currentUser);
    return () => calls.push(['authUnsubscribe']);
  },
}));

const docSnap = (id: string, data?: Record<string, unknown>) => ({
  id,
  exists: () => data !== undefined,
  data: () => data,
});

vi.mock('firebase/firestore', () => ({
  getFirestore: () => ({ kind: 'firestore' }),
  connectFirestoreEmulator: record('connectFirestoreEmulator'),
  collection: (_db: unknown, path: string) => ({ path }),
  doc: (parent: { path: string }, id?: string) => ({ id: id ?? 'generated-id', parent }),
  getDoc: async (ref: { id: string }) => docSnap(ref.id, { name: 'n' }),
  setDoc: record('setDoc', async () => undefined),
  updateDoc: record('updateDoc', async () => undefined),
  deleteDoc: record('deleteDoc', async () => undefined),
  addDoc: async () => ({ id: 'added-id' }),
  where: (...args: unknown[]) => ({ where: args }),
  orderBy: (...args: unknown[]) => ({ orderBy: args }),
  limit: (n: number) => ({ limit: n }),
  query: (base: unknown, ...constraints: unknown[]) => ({ base, constraints }),
  getDocs: async (q: { constraints: unknown[] }) => {
    calls.push(['getDocs', q.constraints]);
    return { docs: ['a', 'b', 'c', 'd'].map((id) => docSnap(id, { id })) };
  },
  runTransaction: async (_db: unknown, fn: (tx: unknown) => Promise<unknown>) =>
    fn({
      get: async (ref: { id: string }) => docSnap(ref.id, { tx: true }),
      set: record('tx.set'),
      update: record('tx.update'),
      delete: record('tx.delete'),
    }),
}));

vi.mock('firebase/storage', () => ({
  getStorage: () => ({ kind: 'storage' }),
  connectStorageEmulator: record('connectStorageEmulator'),
  ref: (_s: unknown, path: string) => ({ fullPath: path }),
  uploadBytes: async (ref: { fullPath: string }, data: Uint8Array, meta: Record<string, unknown>) => ({
    metadata: { fullPath: ref.fullPath, size: data.length, contentType: meta['contentType'], updated: '2026-01-01' },
  }),
  getBytes: async () => new Uint8Array([104, 105]).buffer,
  getDownloadURL: async (ref: { fullPath: string }) => `http://x/${encodeURIComponent(ref.fullPath)}`,
  deleteObject: record('deleteObject', async () => undefined),
  list: async (ref: { fullPath: string }) => {
    calls.push(['list', ref.fullPath]);
    return { items: [{ fullPath: `${ref.fullPath}/a.txt` }], nextPageToken: null };
  },
  getMetadata: async (ref: { fullPath: string }) => ({ fullPath: ref.fullPath, size: 2, updated: '2026-01-01' }),
}));

let childAdded: ((snap: { val: () => unknown }) => void) | undefined;
vi.mock('firebase/database', () => ({
  getDatabase: () => ({ kind: 'database' }),
  connectDatabaseEmulator: record('connectDatabaseEmulator'),
  ref: (_db: unknown, path: string) => ({ path }),
  push: record('push', async () => undefined),
  serverTimestamp: () => 'SERVER_TS',
  query: (ref: unknown, ...constraints: unknown[]) => ({ ref, constraints }),
  orderByChild: (field: string) => ({ orderByChild: field }),
  startAt: (value: number) => ({ startAt: value }),
  onChildAdded: (_q: unknown, cb: (snap: { val: () => unknown }) => void) => {
    childAdded = cb;
    return () => calls.push(['rtdbUnsubscribe']);
  },
  get: async (ref: { path: string }) => ({
    val: () =>
      ref.path.endsWith('empty')
        ? null
        : { u1: { status: 'away', updatedAtEpochMs: 5, metadata: { a: 1 } }, u2: {} },
  }),
}));

const { createFirebaseSdkServices, parseEmulatorHost } = await import('./firebase-sdk-client.js');

describe('createFirebaseSdkServices', () => {
  beforeEach(() => {
    calls.length = 0;
    authState.currentUser = null;
  });

  const services = () =>
    createFirebaseSdkServices({} as never, {
      emulators: {
        auth: '127.0.0.1:9099',
        firestore: '127.0.0.1:8080',
        storage: 'http://127.0.0.1:9199',
        database: '127.0.0.1:9000',
      },
    });

  it('connects every listed service to its emulator', () => {
    services();
    expect(calls.map(([name]) => name)).toEqual([
      'connectAuthEmulator',
      'connectFirestoreEmulator',
      'connectStorageEmulator',
      'connectDatabaseEmulator',
    ]);
    expect(calls[0]?.[2]).toBe('http://127.0.0.1:9099');
    expect(calls[2]?.slice(2)).toEqual(['127.0.0.1', 9199]);
  });

  it('connects nothing without emulator hosts', () => {
    createFirebaseSdkServices({} as never);
    expect(calls).toEqual([]);
  });

  describe('auth', () => {
    it('signs up with a display name, signs in and out, and tracks the current user', async () => {
      const { auth } = services();
      expect(auth.currentUser).toBeNull();
      const created = await auth.createUserWithEmailAndPassword('a@b.c', 'pw', 'Ada');
      expect(created.user.uid).toBe('u1');
      expect(calls.some(([name]) => name === 'updateProfile')).toBe(true);
      expect(await auth.currentUser?.getIdToken()).toBe('token-1');
      await auth.signOut();
      expect(auth.currentUser).toBeNull();
      expect((await auth.signInWithEmailAndPassword('a@b.c', 'pw')).user.refreshToken).toBe('refresh-1');
      const seen: unknown[] = [];
      auth.onAuthStateChanged((user) => seen.push(user?.uid ?? null))();
      expect(seen).toEqual(['u1']);
    });

    it('verifies only the signed-in user\'s current token on the client', async () => {
      const { auth } = services();
      await expect(auth.verifyIdToken('token-1')).rejects.toThrow(/signed-in user/);
      authState.currentUser = fakeUser;
      await expect(auth.verifyIdToken('someone-else')).rejects.toThrow(/signed-in user/);
      expect(await auth.verifyIdToken('token-1')).toMatchObject({
        uid: 'u1',
        email: 'a@b.c',
        name: 'Ada',
        roles: ['teacher'],
        tier: 'pro',
      });
    });

    it('delegates verification to a server verifier when given one', async () => {
      const verifyIdToken = vi.fn(async () => ({ uid: 'server' }));
      const { auth } = createFirebaseSdkServices({} as never, { verifyIdToken });
      expect(await auth.verifyIdToken('any')).toEqual({ uid: 'server' });
    });

    it('refreshes the ID token and rejects OAuth outside a browser', async () => {
      const { auth } = services();
      await expect(auth.refreshIdToken?.()).rejects.toThrow(/No signed-in/);
      authState.currentUser = fakeUser;
      const refreshed = await auth.refreshIdToken?.();
      expect(refreshed?.idToken).toBe('token-2');
      expect(refreshed?.expiresInSeconds).toBeGreaterThan(3000);
      await expect(auth.signInWithOAuthProvider('google')).rejects.toMatchObject({
        code: 'auth/operation-not-supported-in-this-environment',
      });
    });
  });

  describe('firestore', () => {
    it('reads, writes and deletes documents', async () => {
      const { firestore } = services();
      const todos = firestore.collection('todos');
      const ref = todos.doc('t1');
      expect((await ref.get()).data()).toEqual({ name: 'n' });
      await ref.set({ name: 'x' }, { merge: true });
      await ref.update({ name: 'y' });
      await ref.delete();
      expect(calls.map(([name]) => name).slice(-3)).toEqual(['setDoc', 'updateDoc', 'deleteDoc']);
      expect(todos.doc().id).toBe('generated-id');
      expect((await todos.add({ name: 'z' })).id).toBe('added-id');
    });

    it('emulates offset by over-fetching and slicing', async () => {
      const { firestore } = services();
      const page = await firestore.collection('todos').where('done', '==', false).orderBy('name').offset(1).limit(2).get();
      expect(page.docs.map((d) => d.id)).toEqual(['b', 'c', 'd']);
      expect(page.size).toBe(3);
      const [, constraints] = calls.find(([name]) => name === 'getDocs') ?? [];
      expect(constraints).toEqual([{ where: ['done', '==', false] }, { orderBy: ['name', undefined] }, { limit: 3 }]);
    });

    it('routes document calls through the transaction and refuses queries there', async () => {
      const { firestore } = services();
      const result = await firestore.runTransaction?.(async (tx) => {
        const ref = tx.collection('todos').doc('t1');
        await ref.set({ name: 'a' });
        await ref.update({ name: 'b' });
        await ref.delete();
        await tx.collection('todos').add({ name: 'c' });
        await expect(tx.collection('todos').get()).rejects.toMatchObject({ code: 'failed-precondition' });
        return (await ref.get()).data();
      });
      expect(result).toEqual({ tx: true });
      expect(calls.map(([name]) => name)).toEqual(
        expect.arrayContaining(['tx.set', 'tx.update', 'tx.delete']),
      );
    });
  });

  describe('storage', () => {
    it('uploads, downloads, signs, lists a folder prefix and deletes', async () => {
      const { storage } = services();
      const meta = await storage.uploadBytes('docs/a.txt', new Uint8Array([1, 2]), {
        contentType: 'text/plain',
        customMetadata: { k: 'v' },
      });
      expect(meta).toMatchObject({ fullPath: 'docs/a.txt', size: 2, contentType: 'text/plain' });
      expect(new TextDecoder().decode(await storage.getBytes('docs/a.txt'))).toBe('hi');
      expect(await storage.getDownloadURL('docs/a.txt')).toContain('docs%2Fa.txt');
      const listed = await storage.list('docs/');
      expect(calls.find(([name]) => name === 'list')?.[1]).toBe('docs');
      expect(listed.items[0]?.fullPath).toBe('docs/a.txt');
      expect(listed.nextPageToken).toBeUndefined();
      await storage.deleteObject('docs/a.txt');
      expect((await storage.list()).items).toHaveLength(1);
    });
  });

  describe('realtime', () => {
    it('pushes events under a sanitized channel key and delivers new ones', async () => {
      const { realtime } = services();
      await realtime.publish('room.1/a', 'ping', { n: 1 }, 'me');
      const [, pushRef, value] = calls.find(([name]) => name === 'push') ?? [];
      expect(pushRef).toEqual({ path: 'channels/room_1_a' });
      expect(value).toMatchObject({ event: 'ping', payload: { n: 1 }, senderId: 'me', serverTime: 'SERVER_TS' });

      const seen: unknown[] = [];
      const stop = realtime.onSnapshot('room.1/a', (envelope) => seen.push(envelope));
      childAdded?.({ val: () => ({ event: 'ping', payload: { n: 2 }, sentAtEpochMs: 9 }) });
      expect(seen).toEqual([{ channel: 'room.1/a', event: 'ping', payload: { n: 2 }, sentAtEpochMs: 9, senderId: undefined }]);
      stop();
      expect(calls.some(([name]) => name === 'rtdbUnsubscribe')).toBe(true);
    });

    it('maps presence entries with defaults', async () => {
      const { realtime } = services();
      const states = await realtime.getPresence('room');
      expect(states[0]).toEqual({ userId: 'u1', status: 'away', updatedAtEpochMs: 5, metadata: { a: 1 } });
      expect(states[1]).toMatchObject({ userId: 'u2', status: 'online', metadata: undefined });
      expect(await realtime.getPresence('empty')).toEqual([]);
    });
  });
});

describe('parseEmulatorHost', () => {
  it('accepts host:port with or without a scheme', () => {
    expect(parseEmulatorHost('127.0.0.1:9099')).toEqual({ host: '127.0.0.1', port: 9099 });
    expect(parseEmulatorHost('http://localhost:8080')).toEqual({ host: 'localhost', port: 8080 });
  });

  it('rejects values without a valid port', () => {
    expect(() => parseEmulatorHost('localhost')).toThrow(/host:port/);
    expect(() => parseEmulatorHost('localhost:99999')).toThrow(/host:port/);
    expect(() => parseEmulatorHost(':80')).toThrow(/host:port/);
  });
});
