import type { FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  connectDatabaseEmulator,
  get as getRtdb,
  getDatabase,
  onChildAdded,
  push,
  query as rtdbQuery,
  ref as rtdbRef,
  serverTimestamp,
  startAt,
  orderByChild,
  type Database,
} from 'firebase/database';
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit as limitTo,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type CollectionReference,
  type DocumentData,
  type DocumentReference,
  type Firestore,
  type Query,
  type QueryConstraint,
  type Transaction,
} from 'firebase/firestore';
import {
  connectStorageEmulator,
  deleteObject,
  getBytes,
  getDownloadURL,
  getMetadata,
  getStorage,
  list,
  ref as storageRef,
  uploadBytes,
  type FirebaseStorage,
  type FullMetadata,
} from 'firebase/storage';
import type {
  FirebaseAuthClientLike,
  FirebaseRealtimeClientLike,
  FirebaseServicesLike,
  FirebaseStorageClientLike,
  FirebaseStorageMetadataLike,
  FirebaseUserLike,
  FirestoreClientLike,
  FirestoreCollectionRefLike,
  FirestoreDocRefLike,
  FirestoreDocSnapshotLike,
  FirestoreQueryLike,
  FirestoreQuerySnapshotLike,
  FirestoreWhereOp,
} from './firebase-types.js';

/**
 * Host/port pairs of the Firebase Local Emulator Suite. Every field is optional;
 * only the services listed are pointed at an emulator.
 */
export interface FirebaseEmulatorHosts {
  /** Auth emulator origin, e.g. `http://127.0.0.1:9099`. */
  readonly auth?: string;
  /** Firestore emulator `host:port`, e.g. `127.0.0.1:8080`. */
  readonly firestore?: string;
  /** Realtime Database emulator `host:port`, e.g. `127.0.0.1:9000`. */
  readonly database?: string;
  /** Storage emulator `host:port`, e.g. `127.0.0.1:9199`. */
  readonly storage?: string;
}

/**
 * Options for {@link createFirebaseSdkServices}.
 */
export interface FirebaseSdkServicesOptions {
  /** Connect the SDK services to the Local Emulator Suite. */
  readonly emulators?: FirebaseEmulatorHosts;
  /**
   * Server-side ID token verification, e.g. `firebase-admin`'s
   * `getAuth().verifyIdToken`. Without it, only the signed-in user's own current
   * token is accepted (the client SDK cannot verify arbitrary tokens).
   */
  readonly verifyIdToken?: FirebaseAuthClientLike['verifyIdToken'];
  /** Root path of realtime channels in the Realtime Database. @defaultValue `'channels'` */
  readonly realtimeRoot?: string;
  /** Root path of presence entries in the Realtime Database. @defaultValue `'presence'` */
  readonly presenceRoot?: string;
}

/**
 * Splits `host:port` (or `http://host:port`) into its parts.
 *
 * @throws {Error} When the port is missing or not a number.
 */
export function parseEmulatorHost(value: string): { readonly host: string; readonly port: number } {
  const withoutScheme = value.includes('://') ? value.slice(value.indexOf('://') + 3) : value;
  const colon = withoutScheme.lastIndexOf(':');
  const port = Number.parseInt(withoutScheme.slice(colon + 1), 10);
  if (colon <= 0 || !Number.isInteger(port) || port <= 0 || port > 65_535) {
    throw new Error(`Invalid emulator host "${value}", expected host:port`);
  }
  return { host: withoutScheme.slice(0, colon), port };
}

/**
 * Adapts the official modular Firebase JS SDK (`firebase/*`) to the
 * {@link FirebaseServicesLike} bundle that every provider in this library takes.
 *
 * @example
 * ```ts
 * const app = initializeApp({ projectId: 'demo-mono-magic', apiKey: 'demo' });
 * const services = createFirebaseSdkServices(app, {
 *   emulators: { auth: 'http://127.0.0.1:9099', firestore: '127.0.0.1:8080' },
 * });
 * const repo = new FirebaseFirestoreRepository(services, 'todos');
 * ```
 */
export function createFirebaseSdkServices(
  app: FirebaseApp,
  options: FirebaseSdkServicesOptions = {},
): FirebaseServicesLike {
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const storage = getStorage(app);
  const database = getDatabase(app);
  const { emulators } = options;
  if (emulators?.auth) {
    const origin = emulators.auth.includes('://') ? emulators.auth : `http://${emulators.auth}`;
    connectAuthEmulator(auth, origin, { disableWarnings: true });
  }
  if (emulators?.firestore) {
    const { host, port } = parseEmulatorHost(emulators.firestore);
    connectFirestoreEmulator(firestore, host, port);
  }
  if (emulators?.storage) {
    const { host, port } = parseEmulatorHost(emulators.storage);
    connectStorageEmulator(storage, host, port);
  }
  if (emulators?.database) {
    const { host, port } = parseEmulatorHost(emulators.database);
    connectDatabaseEmulator(database, host, port);
  }
  return {
    auth: createSdkAuthClient(auth, options.verifyIdToken),
    firestore: createSdkFirestoreClient(firestore),
    storage: createSdkStorageClient(storage),
    realtime: createSdkRealtimeClient(
      database,
      options.realtimeRoot ?? 'channels',
      options.presenceRoot ?? 'presence',
    ),
  };
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/**
 * Wraps a Firebase `User`, exposing its refresh token for {@link FirebaseUserLike}.
 */
function toUserLike(user: User): FirebaseUserLike {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    refreshToken: user.refreshToken,
    getIdToken: (forceRefresh?: boolean) => user.getIdToken(forceRefresh),
  };
}

/**
 * Adapts `firebase/auth` to {@link FirebaseAuthClientLike}.
 */
export function createSdkAuthClient(
  auth: Auth,
  verifyIdToken?: FirebaseAuthClientLike['verifyIdToken'],
): FirebaseAuthClientLike {
  return {
    get currentUser() {
      return auth.currentUser ? toUserLike(auth.currentUser) : null;
    },
    async signInWithEmailAndPassword(email, password) {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      return { user: toUserLike(credential.user) };
    },
    async createUserWithEmailAndPassword(email, password, displayName) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(credential.user, { displayName });
      }
      return { user: toUserLike(credential.user) };
    },
    async signInWithOAuthProvider(providerId) {
      // Popup/redirect flows need a browser; apps call the SDK's signInWithPopup
      // themselves and this library picks the user up via onAuthStateChanged.
      throw Object.assign(new Error(`OAuth sign-in with ${providerId} needs a browser popup or redirect`), {
        code: 'auth/operation-not-supported-in-this-environment',
      });
    },
    async signOut() {
      await signOut(auth);
    },
    async verifyIdToken(idToken) {
      if (verifyIdToken) return verifyIdToken(idToken);
      const user = auth.currentUser;
      if (!user || (await user.getIdToken()) !== idToken) {
        throw Object.assign(new Error('Only the signed-in user\'s current ID token can be verified on the client'), {
          code: 'auth/invalid-id-token',
        });
      }
      const { claims } = await user.getIdTokenResult();
      const roles = Array.isArray(claims['roles']) ? (claims['roles'] as string[]) : undefined;
      return {
        ...claims,
        uid: user.uid,
        email: user.email ?? undefined,
        name: user.displayName ?? undefined,
        ...(roles ? { roles } : {}),
      };
    },
    async refreshIdToken() {
      const user = auth.currentUser;
      if (!user) {
        throw Object.assign(new Error('No signed-in Firebase user to refresh'), { code: 'auth/user-token-expired' });
      }
      const result = await user.getIdTokenResult(true);
      const expiresInSeconds = Math.max(
        0,
        Math.round((Date.parse(result.expirationTime) - Date.now()) / 1000),
      );
      return {
        idToken: result.token,
        refreshToken: user.refreshToken,
        expiresInSeconds,
        user: toUserLike(user),
      };
    },
    onAuthStateChanged(callback) {
      return onAuthStateChanged(auth, (user) => callback(user ? toUserLike(user) : null));
    },
  };
}

// ---------------------------------------------------------------------------
// Firestore
// ---------------------------------------------------------------------------

/** Reads/writes go either straight to Firestore or through a transaction. */
interface FirestoreIo {
  readonly transaction?: Transaction;
}

/**
 * Wraps a Firestore `DocumentSnapshot`.
 */
function toDocSnapshot<T>(snapshot: { id: string; exists(): boolean; data(): DocumentData | undefined }): FirestoreDocSnapshotLike<T> {
  return {
    id: snapshot.id,
    exists: snapshot.exists(),
    data: () => snapshot.data() as T | undefined,
  };
}

/**
 * Adapts a Firestore document reference, routing through `io.transaction` when set.
 */
function toDocRef<T>(reference: DocumentReference, io: FirestoreIo): FirestoreDocRefLike<T> {
  const tx = io.transaction;
  return {
    id: reference.id,
    async get() {
      return toDocSnapshot<T>(tx ? await tx.get(reference) : await getDoc(reference));
    },
    async set(data, setOptions) {
      const value = data as DocumentData;
      if (tx) tx.set(reference, value, { merge: setOptions?.merge ?? false });
      else await setDoc(reference, value, { merge: setOptions?.merge ?? false });
    },
    async update(data) {
      const value = data as DocumentData;
      if (tx) tx.update(reference, value);
      else await updateDoc(reference, value);
    },
    async delete() {
      if (tx) tx.delete(reference);
      else await deleteDoc(reference);
    },
  };
}

/**
 * Adapts a Firestore query. `offset` is emulated by over-fetching and slicing,
 * because the client SDK has no offset cursor.
 */
function toQuery<T>(
  base: Query,
  constraints: ReadonlyArray<QueryConstraint>,
  window: { readonly limit?: number; readonly offset: number },
  io: FirestoreIo,
): FirestoreQueryLike<T> {
  const extend = (constraint: QueryConstraint) => toQuery<T>(base, [...constraints, constraint], window, io);
  return {
    where: (field: string, op: FirestoreWhereOp, value: unknown) => extend(where(field, op, value)),
    orderBy: (field: string, direction?: 'asc' | 'desc') => extend(orderBy(field, direction)),
    limit: (count: number) => toQuery<T>(base, constraints, { ...window, limit: count }, io),
    offset: (count: number) => toQuery<T>(base, constraints, { ...window, offset: count }, io),
    async get(): Promise<FirestoreQuerySnapshotLike<T>> {
      if (io.transaction) {
        throw Object.assign(new Error('Queries are not supported inside client SDK transactions'), {
          code: 'failed-precondition',
        });
      }
      const all = [...constraints];
      if (window.limit !== undefined) all.push(limitTo(window.limit + window.offset));
      const snapshot = await getDocs(query(base, ...all));
      const docs = snapshot.docs.slice(window.offset).map((d) => toDocSnapshot<T>(d));
      return { docs, size: docs.length };
    },
  };
}

/**
 * Adapts `firebase/firestore` to {@link FirestoreClientLike}.
 */
export function createSdkFirestoreClient(firestore: Firestore, io: FirestoreIo = {}): FirestoreClientLike {
  return {
    collection<T = Record<string, unknown>>(path: string): FirestoreCollectionRefLike<T> {
      const reference: CollectionReference = collection(firestore, path);
      return {
        ...toQuery<T>(reference, [], { offset: 0 }, io),
        doc: (id?: string) => toDocRef<T>(id ? doc(reference, id) : doc(reference), io),
        async add(data) {
          if (io.transaction) {
            const created = doc(reference);
            io.transaction.set(created, data as DocumentData);
            return toDocRef<T>(created, io);
          }
          return toDocRef<T>(await addDoc(reference, data as DocumentData), io);
        },
      };
    },
    runTransaction<TResult>(update: (tx: FirestoreClientLike) => Promise<TResult>): Promise<TResult> {
      return runTransaction(firestore, (transaction) =>
        update(createSdkFirestoreClient(firestore, { transaction })),
      );
    },
  };
}

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

/**
 * Maps SDK object metadata to {@link FirebaseStorageMetadataLike}.
 */
function toStorageMetadata(meta: FullMetadata): FirebaseStorageMetadataLike {
  return {
    fullPath: meta.fullPath,
    size: meta.size,
    contentType: meta.contentType,
    md5Hash: meta.md5Hash,
    updated: meta.updated,
    customMetadata: meta.customMetadata,
  };
}

/**
 * Adapts `firebase/storage` to {@link FirebaseStorageClientLike}.
 */
export function createSdkStorageClient(storage: FirebaseStorage): FirebaseStorageClientLike {
  return {
    async uploadBytes(path, data, metadata) {
      const result = await uploadBytes(storageRef(storage, path), data, {
        contentType: metadata?.contentType,
        customMetadata: metadata?.customMetadata ? { ...metadata.customMetadata } : undefined,
      });
      return toStorageMetadata(result.metadata);
    },
    async getBytes(path) {
      return new Uint8Array(await getBytes(storageRef(storage, path)));
    },
    // Download URLs carry a long-lived token; expiry options need a server (Admin SDK).
    getDownloadURL: (path) => getDownloadURL(storageRef(storage, path)),
    deleteObject: (path) => deleteObject(storageRef(storage, path)),
    async list(prefix = '', listOptions) {
      // The SDK lists "folders"; strip the trailing slash of a folder prefix.
      const folder = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
      const page = await list(storageRef(storage, folder), {
        maxResults: listOptions?.maxResults,
        pageToken: listOptions?.pageToken,
      });
      const items = await Promise.all(page.items.map(async (item) => toStorageMetadata(await getMetadata(item))));
      return { items, nextPageToken: page.nextPageToken ?? undefined };
    },
  };
}

// ---------------------------------------------------------------------------
// Realtime Database
// ---------------------------------------------------------------------------

/** Shape of one event stored under `<realtimeRoot>/<channel>`. */
interface StoredEnvelope {
  readonly event: string;
  readonly payload: unknown;
  readonly sentAtEpochMs: number;
  readonly senderId?: string;
}

/**
 * Keeps a channel name usable as one Realtime Database path segment.
 */
function channelKey(channel: string): string {
  let key = '';
  for (const ch of channel) key += '.#$[]/'.includes(ch) ? '_' : ch;
  return key;
}

/**
 * Adapts `firebase/database` to {@link FirebaseRealtimeClientLike}: each channel
 * is an append-only list of events, and subscribers only see events sent after
 * they subscribed.
 */
export function createSdkRealtimeClient(
  database: Database,
  realtimeRoot = 'channels',
  presenceRoot = 'presence',
): FirebaseRealtimeClientLike {
  return {
    async publish(channel, event, payload, senderId) {
      await push(rtdbRef(database, `${realtimeRoot}/${channelKey(channel)}`), {
        event,
        payload: payload ?? null,
        sentAtEpochMs: Date.now(),
        serverTime: serverTimestamp(),
        ...(senderId ? { senderId } : {}),
      });
    },
    onSnapshot(channel, callback) {
      const since = Date.now();
      const events = rtdbQuery(
        rtdbRef(database, `${realtimeRoot}/${channelKey(channel)}`),
        orderByChild('sentAtEpochMs'),
        startAt(since),
      );
      return onChildAdded(events, (snapshot) => {
        const stored = snapshot.val() as StoredEnvelope;
        callback({
          channel,
          event: stored.event,
          payload: stored.payload as never,
          sentAtEpochMs: stored.sentAtEpochMs,
          senderId: stored.senderId,
        });
      });
    },
    async getPresence(channel) {
      const snapshot = await getRtdb(rtdbRef(database, `${presenceRoot}/${channelKey(channel)}`));
      const value = (snapshot.val() ?? {}) as Record<string, Record<string, unknown>>;
      return Object.entries(value).map(([userId, entry]) => ({
        userId,
        status: typeof entry['status'] === 'string' ? entry['status'] : 'online',
        updatedAtEpochMs: typeof entry['updatedAtEpochMs'] === 'number' ? entry['updatedAtEpochMs'] : Date.now(),
        metadata:
          typeof entry['metadata'] === 'object' && entry['metadata'] !== null
            ? (entry['metadata'] as Readonly<Record<string, unknown>>)
            : undefined,
      }));
    },
  };
}
