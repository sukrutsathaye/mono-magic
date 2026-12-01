import type { Result } from '@mono-magic/utils-ts-core';
import type { DataAccessError } from '../common/query.interface.js';
import type {
  CacheEntry,
  CacheSetOptions,
  CacheStats,
  ICacheProvider,
  IDistributedLock,
  LockLease,
} from './cache.interface.js';

/**
 * Abstract base class for {@link ICacheProvider} implementations.
 */
export abstract class BaseCacheProvider implements ICacheProvider {
  public abstract get<T = string>(key: string): Promise<Result<T | null, DataAccessError>>;
  public abstract set<T = string>(
    key: string,
    value: T,
    options?: CacheSetOptions,
  ): Promise<Result<CacheEntry, DataAccessError>>;
  public abstract delete(key: string): Promise<Result<boolean, DataAccessError>>;
  public abstract exists(key: string): Promise<Result<boolean, DataAccessError>>;
  public abstract getEntry(key: string): Promise<Result<CacheEntry | null, DataAccessError>>;
  public abstract getStats(): Promise<Result<CacheStats, DataAccessError>>;
  public abstract clear(): Promise<Result<void, DataAccessError>>;
}

/**
 * Abstract base class for {@link IDistributedLock} implementations.
 */
export abstract class BaseDistributedLock implements IDistributedLock {
  public abstract acquire(
    resourceKey: string,
    ttlMs: number,
  ): Promise<Result<LockLease, DataAccessError>>;
  public abstract renew(lease: LockLease, ttlMs: number): Promise<Result<LockLease, DataAccessError>>;
  public abstract release(lease: LockLease): Promise<Result<void, DataAccessError>>;
  public abstract isLocked(resourceKey: string): Promise<Result<boolean, DataAccessError>>;
}
