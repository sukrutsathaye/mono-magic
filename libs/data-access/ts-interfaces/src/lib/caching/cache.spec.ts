import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import { describe, expect, it } from 'vitest';
import type { DataAccessError } from '../common/query.interface.js';
import {
  roundtripCacheEntryProto,
  roundtripCacheStatsProto,
  roundtripLockLeaseProto,
} from '../proto/proto-codecs.js';
import {
  runCacheProviderContractTests,
  runDistributedLockContractTests,
} from '../testing/contract-suites.js';
import { BaseCacheProvider, BaseDistributedLock } from './cache.abstract.js';
import type {
  CacheEntry,
  CacheSetOptions,
  CacheStats,
  LockLease,
} from './cache.interface.js';

interface StoredItem {
  readonly entry: CacheEntry;
  readonly expiresAtMs: number | null;
}

class InMemoryCacheProvider extends BaseCacheProvider {
  private readonly store = new Map<string, StoredItem>();
  private hits = 0;
  private misses = 0;

  private pruneIfExpired(key: string): StoredItem | undefined {
    const item = this.store.get(key);
    if (!item) return undefined;
    if (item.expiresAtMs !== null && Date.now() >= item.expiresAtMs) {
      this.store.delete(key);
      return undefined;
    }
    return item;
  }

  public async get<T = string>(key: string): Promise<Result<T | null, DataAccessError>> {
    const item = this.pruneIfExpired(key);
    if (!item) {
      this.misses += 1;
      return ok(null);
    }
    this.hits += 1;
    return ok(JSON.parse(item.entry.value) as T);
  }

  public async set<T = string>(
    key: string,
    value: T,
    options?: CacheSetOptions,
  ): Promise<Result<CacheEntry, DataAccessError>> {
    if (!key.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'Cache key must not be empty',
        retryable: false,
      });
    }
    const ttlSeconds = options?.ttlSeconds ?? 0;
    const entry: CacheEntry = {
      key,
      value: JSON.stringify(value),
      ttlSeconds,
      createdAt: new Date().toISOString(),
    };
    const expiresAtMs = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { entry, expiresAtMs });
    return ok(entry);
  }

  public async delete(key: string): Promise<Result<boolean, DataAccessError>> {
    return ok(this.store.delete(key));
  }

  public async exists(key: string): Promise<Result<boolean, DataAccessError>> {
    return ok(this.pruneIfExpired(key) !== undefined);
  }

  public async getEntry(key: string): Promise<Result<CacheEntry | null, DataAccessError>> {
    const item = this.pruneIfExpired(key);
    return ok(item ? item.entry : null);
  }

  public async getStats(): Promise<Result<CacheStats, DataAccessError>> {
    for (const key of this.store.keys()) {
      this.pruneIfExpired(key);
    }
    return ok({
      hits: this.hits,
      misses: this.misses,
      keyCount: this.store.size,
    });
  }

  public async clear(): Promise<Result<void, DataAccessError>> {
    this.store.clear();
    return ok(undefined);
  }
}

interface ActiveLease {
  readonly lease: LockLease;
  readonly expiresAtMs: number;
}

class InMemoryDistributedLock extends BaseDistributedLock {
  private readonly locks = new Map<string, ActiveLease>();
  private counter = 0;

  private activeLease(resourceKey: string): ActiveLease | undefined {
    const existing = this.locks.get(resourceKey);
    if (!existing) return undefined;
    if (Date.now() >= existing.expiresAtMs) {
      this.locks.delete(resourceKey);
      return undefined;
    }
    return existing;
  }

  public async acquire(
    resourceKey: string,
    ttlMs: number,
  ): Promise<Result<LockLease, DataAccessError>> {
    if (!resourceKey.trim() || ttlMs <= 0) {
      return err({
        code: 'VALIDATION',
        message: 'resourceKey must be non-empty and ttlMs must be positive',
        retryable: false,
      });
    }
    if (this.activeLease(resourceKey)) {
      return err({
        code: 'CONFLICT',
        message: `Lock already held for ${resourceKey}`,
        retryable: true,
      });
    }
    this.counter += 1;
    const lease: LockLease = {
      resourceKey,
      token: `tok-${this.counter}`,
      ttlMs,
      acquiredAt: new Date().toISOString(),
    };
    this.locks.set(resourceKey, { lease, expiresAtMs: Date.now() + ttlMs });
    return ok(lease);
  }

  public async renew(
    lease: LockLease,
    ttlMs: number,
  ): Promise<Result<LockLease, DataAccessError>> {
    if (ttlMs <= 0) {
      return err({
        code: 'VALIDATION',
        message: 'ttlMs must be positive',
        retryable: false,
      });
    }
    const existing = this.activeLease(lease.resourceKey);
    if (!existing) {
      return err({
        code: 'NOT_FOUND',
        message: `No active lock for ${lease.resourceKey}`,
        retryable: false,
      });
    }
    if (existing.lease.token !== lease.token) {
      return err({
        code: 'FORBIDDEN',
        message: 'Lock fencing token mismatch',
        retryable: false,
      });
    }
    const renewed: LockLease = { ...existing.lease, ttlMs };
    this.locks.set(lease.resourceKey, { lease: renewed, expiresAtMs: Date.now() + ttlMs });
    return ok(renewed);
  }

  public async release(lease: LockLease): Promise<Result<void, DataAccessError>> {
    const existing = this.activeLease(lease.resourceKey);
    if (!existing) {
      return err({
        code: 'NOT_FOUND',
        message: `No active lock for ${lease.resourceKey}`,
        retryable: false,
      });
    }
    if (existing.lease.token !== lease.token) {
      return err({
        code: 'FORBIDDEN',
        message: 'Lock fencing token mismatch',
        retryable: false,
      });
    }
    this.locks.delete(lease.resourceKey);
    return ok(undefined);
  }

  public async isLocked(resourceKey: string): Promise<Result<boolean, DataAccessError>> {
    return ok(this.activeLease(resourceKey) !== undefined);
  }
}

runCacheProviderContractTests(async () => new InMemoryCacheProvider());
runDistributedLockContractTests(async () => new InMemoryDistributedLock());

describe('cache proto codecs', () => {
  it('round-trips CacheEntry, LockLease, and CacheStats cleanly', () => {
    const entry: CacheEntry = {
      key: 'session:abc',
      value: '{"ok":true}',
      ttlSeconds: 300,
      createdAt: '2026-12-01T23:00:00.000Z',
    };
    expect(roundtripCacheEntryProto(entry)).toEqual(entry);

    const lease: LockLease = {
      resourceKey: 'job:sync',
      token: 'fence-99',
      ttlMs: 15000,
      acquiredAt: '2026-12-01T23:00:00.000Z',
    };
    expect(roundtripLockLeaseProto(lease)).toEqual(lease);

    const stats: CacheStats = { hits: 42, misses: 7, keyCount: 19 };
    expect(roundtripCacheStatsProto(stats)).toEqual(stats);
  });
});
