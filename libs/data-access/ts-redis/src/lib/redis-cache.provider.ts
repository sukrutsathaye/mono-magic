import {
  BaseCacheProvider,
  type CacheEntry,
  type CacheSetOptions,
  type CacheStats,
  type DataAccessError,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import { mapRedisError } from './redis-error.js';
import type { RedisClientLike, RedisProviderOptions } from './redis-types.js';

interface StoredEnvelope {
  readonly value: string;
  readonly ttlSeconds: number;
  readonly createdAt: string;
}

/**
 * Redis/Valkey implementation of {@link BaseCacheProvider} (`ICacheProvider`).
 */
export class RedisCacheProvider extends BaseCacheProvider {
  private readonly client: RedisClientLike;
  private readonly keyPrefix: string;
  private readonly defaultTtlSeconds: number;
  private readonly providerName: string;
  private hits = 0;
  private misses = 0;

  public constructor(client: RedisClientLike, options?: RedisProviderOptions) {
    super();
    this.client = client;
    this.keyPrefix = options?.keyPrefix ?? 'mm:cache:';
    this.defaultTtlSeconds = options?.defaultTtlSeconds ?? 0;
    this.providerName = options?.providerName ?? 'redis';
  }

  private namespacedKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  private validateKey(key: string): DataAccessError | null {
    if (!key.trim()) {
      return {
        code: 'VALIDATION',
        message: 'Cache key must not be empty',
        retryable: false,
        details: { provider: this.providerName },
      };
    }
    return null;
  }

  public async get<T = string>(key: string): Promise<Result<T | null, DataAccessError>> {
    const validationErr = this.validateKey(key);
    if (validationErr) {
      return err(validationErr);
    }
    try {
      const raw = await this.client.get(this.namespacedKey(key));
      if (raw === null) {
        this.misses += 1;
        return ok(null);
      }
      const envelope = JSON.parse(raw) as StoredEnvelope;
      this.hits += 1;
      return ok(JSON.parse(envelope.value) as T);
    } catch (error) {
      return err(mapRedisError(error, `Failed to get cache key "${key}"`, this.providerName));
    }
  }

  public async set<T = string>(
    key: string,
    value: T,
    options?: CacheSetOptions,
  ): Promise<Result<CacheEntry, DataAccessError>> {
    const validationErr = this.validateKey(key);
    if (validationErr) {
      return err(validationErr);
    }
    const ttlSeconds = options?.ttlSeconds ?? this.defaultTtlSeconds;
    if (ttlSeconds < 0) {
      return err({
        code: 'VALIDATION',
        message: 'ttlSeconds must be non-negative',
        retryable: false,
        details: { provider: this.providerName },
      });
    }

    const serializedValue = JSON.stringify(value);
    const createdAt = new Date().toISOString();
    const envelope: StoredEnvelope = {
      value: serializedValue,
      ttlSeconds,
      createdAt,
    };

    try {
      await this.client.set(
        this.namespacedKey(key),
        JSON.stringify(envelope),
        ttlSeconds > 0 ? { ex: ttlSeconds } : undefined,
      );
      return ok({
        key,
        value: serializedValue,
        ttlSeconds,
        createdAt,
      });
    } catch (error) {
      return err(mapRedisError(error, `Failed to set cache key "${key}"`, this.providerName));
    }
  }

  public async delete(key: string): Promise<Result<boolean, DataAccessError>> {
    const validationErr = this.validateKey(key);
    if (validationErr) {
      return err(validationErr);
    }
    try {
      const removed = await this.client.del(this.namespacedKey(key));
      return ok(removed > 0);
    } catch (error) {
      return err(mapRedisError(error, `Failed to delete cache key "${key}"`, this.providerName));
    }
  }

  public async exists(key: string): Promise<Result<boolean, DataAccessError>> {
    const validationErr = this.validateKey(key);
    if (validationErr) {
      return err(validationErr);
    }
    try {
      const count = await this.client.exists(this.namespacedKey(key));
      return ok(count > 0);
    } catch (error) {
      return err(mapRedisError(error, `Failed to check cache key "${key}"`, this.providerName));
    }
  }

  public async getEntry(key: string): Promise<Result<CacheEntry | null, DataAccessError>> {
    const validationErr = this.validateKey(key);
    if (validationErr) {
      return err(validationErr);
    }
    try {
      const raw = await this.client.get(this.namespacedKey(key));
      if (raw === null) {
        return ok(null);
      }
      const envelope = JSON.parse(raw) as StoredEnvelope;
      return ok({
        key,
        value: envelope.value,
        ttlSeconds: envelope.ttlSeconds,
        createdAt: envelope.createdAt,
      });
    } catch (error) {
      return err(mapRedisError(error, `Failed to fetch cache entry "${key}"`, this.providerName));
    }
  }

  public async getStats(): Promise<Result<CacheStats, DataAccessError>> {
    try {
      const keys = await this.client.keys(`${this.keyPrefix}*`);
      return ok({
        hits: this.hits,
        misses: this.misses,
        keyCount: keys.length,
      });
    } catch (error) {
      return err(mapRedisError(error, 'Failed to read cache stats', this.providerName));
    }
  }

  public async clear(): Promise<Result<void, DataAccessError>> {
    try {
      const keys = await this.client.keys(`${this.keyPrefix}*`);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
      return ok(undefined);
    } catch (error) {
      return err(mapRedisError(error, 'Failed to clear cache namespace', this.providerName));
    }
  }
}
