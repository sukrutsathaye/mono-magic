import type { Result } from '@mono-magic/utils-ts-core';
import type { DataAccessError } from '../common/query.interface.js';

/**
 * Serialized cache entry stored in Redis/Valkey or an in-memory {@link ICacheProvider}.
 * Mirrors `monomagic.cache.v1.CacheEntry`.
 */
export interface CacheEntry {
  /** Namespaced cache key. */
  readonly key: string;
  /** UTF-8 JSON or opaque string payload. */
  readonly value: string;
  /** Time-to-live in seconds (`0` indicates no expiration). */
  readonly ttlSeconds: number;
  /** RFC 3339 creation timestamp. */
  readonly createdAt: string;
}

/**
 * Distributed lock lease returned by {@link IDistributedLock.acquire}.
 * Mirrors `monomagic.cache.v1.LockLease`.
 */
export interface LockLease {
  /** Resource lock key. */
  readonly resourceKey: string;
  /** Unique fencing token identifying the lock holder. */
  readonly token: string;
  /** Lease expiration duration in milliseconds. */
  readonly ttlMs: number;
  /** RFC 3339 acquisition timestamp. */
  readonly acquiredAt: string;
}

/**
 * Point-in-time cache telemetry snapshot for observability and health checks.
 * Mirrors `monomagic.cache.v1.CacheStats`.
 */
export interface CacheStats {
  /** Total cache hit count. */
  readonly hits: number;
  /** Total cache miss count. */
  readonly misses: number;
  /** Current approximate key count. */
  readonly keyCount: number;
}

/**
 * Options for writing a value into an {@link ICacheProvider}.
 */
export interface CacheSetOptions {
  /** Optional time-to-live in seconds (`0` or omitted means no expiration). */
  readonly ttlSeconds?: number;
}

/**
 * Vendor-agnostic contract for key-value caching providers (e.g., Redis/Valkey).
 */
export interface ICacheProvider {
  /** Retrieves the cached value for `key`, or `null` on a cache miss. */
  get<T = string>(key: string): Promise<Result<T | null, DataAccessError>>;
  /** Stores `value` under `key` with optional TTL options. */
  set<T = string>(
    key: string,
    value: T,
    options?: CacheSetOptions,
  ): Promise<Result<CacheEntry, DataAccessError>>;
  /** Deletes `key` from the cache, returning `true` if a key was removed. */
  delete(key: string): Promise<Result<boolean, DataAccessError>>;
  /** Returns `true` if `key` currently exists and has not expired. */
  exists(key: string): Promise<Result<boolean, DataAccessError>>;
  /** Retrieves the raw serialized {@link CacheEntry} metadata for `key`, or `null` on miss. */
  getEntry(key: string): Promise<Result<CacheEntry | null, DataAccessError>>;
  /** Returns a point-in-time {@link CacheStats} telemetry snapshot. */
  getStats(): Promise<Result<CacheStats, DataAccessError>>;
  /** Clears all entries within this cache provider's namespace. */
  clear(): Promise<Result<void, DataAccessError>>;
}

/**
 * Vendor-agnostic contract for distributed mutual-exclusion locks with fencing tokens.
 */
export interface IDistributedLock {
  /**
   * Attempts to acquire an exclusive lock on `resourceKey` for `ttlMs` milliseconds.
   * Returns `CONFLICT` when another holder already owns an active lease.
   */
  acquire(resourceKey: string, ttlMs: number): Promise<Result<LockLease, DataAccessError>>;
  /**
   * Extends an existing lock lease by `ttlMs` milliseconds.
   * Fails with `PERMISSION_DENIED` if the fencing token does not match the active holder,
   * or `NOT_FOUND` if the lease has expired or been released.
   */
  renew(lease: LockLease, ttlMs: number): Promise<Result<LockLease, DataAccessError>>;
  /**
   * Releases an active lock lease if the fencing token matches the current holder.
   * Fails with `PERMISSION_DENIED` on token mismatch or `NOT_FOUND` if no active lease exists.
   */
  release(lease: LockLease): Promise<Result<void, DataAccessError>>;
  /** Returns `true` if `resourceKey` is currently held by an unexpired lease. */
  isLocked(resourceKey: string): Promise<Result<boolean, DataAccessError>>;
}
