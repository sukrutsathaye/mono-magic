import { randomUUID } from 'node:crypto';
import {
  BaseDistributedLock,
  type DataAccessError,
  type LockLease,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import { mapRedisError } from './redis-error.js';
import type { RedisClientLike, RedisProviderOptions } from './redis-types.js';

/**
 * Atomic Lua script for fencing-token-checked lease renewal.
 * Returns `1` if renewed, `0` if held by another token, `-1` if absent/expired.
 */
const RENEW_LOCK_SCRIPT = `
local current = redis.call("get", KEYS[1])
if not current then
  return -1
end
if current == ARGV[1] then
  return redis.call("pexpire", KEYS[1], tonumber(ARGV[2]))
end
return 0
`.trim();

/**
 * Atomic Lua script for fencing-token-checked lock release.
 * Returns `1` if deleted, `0` if held by another token, `-1` if absent/expired.
 */
const RELEASE_LOCK_SCRIPT = `
local current = redis.call("get", KEYS[1])
if not current then
  return -1
end
if current == ARGV[1] then
  return redis.call("del", KEYS[1])
end
return 0
`.trim();

/**
 * Redis/Valkey implementation of {@link BaseDistributedLock} (`IDistributedLock`)
 * using atomic `SET NX PX` acquisition and Lua fencing-token verification.
 */
export class RedisDistributedLock extends BaseDistributedLock {
  private readonly client: RedisClientLike;
  private readonly keyPrefix: string;
  private readonly providerName: string;

  public constructor(client: RedisClientLike, options?: RedisProviderOptions) {
    super();
    this.client = client;
    this.keyPrefix = options?.keyPrefix ?? 'mm:lock:';
    this.providerName = options?.providerName ?? 'redis';
  }

  private lockKey(resourceKey: string): string {
    return `${this.keyPrefix}${resourceKey}`;
  }

  public async acquire(
    resourceKey: string,
    ttlMs: number,
  ): Promise<Result<LockLease, DataAccessError>> {
    if (!resourceKey.trim() || !Number.isFinite(ttlMs) || ttlMs <= 0) {
      return err({
        code: 'VALIDATION',
        message: 'resourceKey must be non-empty and ttlMs must be positive',
        retryable: false,
        details: { provider: this.providerName },
      });
    }

    const token = randomUUID();
    const acquiredAt = new Date().toISOString();

    try {
      const response = await this.client.set(this.lockKey(resourceKey), token, {
        px: Math.trunc(ttlMs),
        nx: true,
      });
      if (response !== 'OK') {
        return err({
          code: 'CONFLICT',
          message: `Distributed lock already held for "${resourceKey}"`,
          retryable: true,
          details: { provider: this.providerName },
        });
      }
      return ok({
        resourceKey,
        token,
        ttlMs: Math.trunc(ttlMs),
        acquiredAt,
      });
    } catch (error) {
      return err(
        mapRedisError(error, `Failed to acquire lock "${resourceKey}"`, this.providerName),
      );
    }
  }

  public async renew(
    lease: LockLease,
    ttlMs: number,
  ): Promise<Result<LockLease, DataAccessError>> {
    if (!lease.resourceKey.trim() || !lease.token.trim() || !Number.isFinite(ttlMs) || ttlMs <= 0) {
      return err({
        code: 'VALIDATION',
        message: 'lease and positive ttlMs are required for lock renewal',
        retryable: false,
        details: { provider: this.providerName },
      });
    }

    try {
      const result = Number(
        await this.client.eval(
          RENEW_LOCK_SCRIPT,
          [this.lockKey(lease.resourceKey)],
          [lease.token, String(Math.trunc(ttlMs))],
        ),
      );

      if (result === -1) {
        return err({
          code: 'NOT_FOUND',
          message: `No active lock found for "${lease.resourceKey}"`,
          retryable: false,
          details: { provider: this.providerName },
        });
      }
      if (result === 0) {
        return err({
          code: 'FORBIDDEN',
          message: `Fencing token mismatch for lock "${lease.resourceKey}"`,
          retryable: false,
          details: { provider: this.providerName },
        });
      }

      return ok({
        ...lease,
        ttlMs: Math.trunc(ttlMs),
      });
    } catch (error) {
      return err(
        mapRedisError(error, `Failed to renew lock "${lease.resourceKey}"`, this.providerName),
      );
    }
  }

  public async release(lease: LockLease): Promise<Result<void, DataAccessError>> {
    if (!lease.resourceKey.trim() || !lease.token.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'lease resourceKey and token must not be empty',
        retryable: false,
        details: { provider: this.providerName },
      });
    }

    try {
      const result = Number(
        await this.client.eval(
          RELEASE_LOCK_SCRIPT,
          [this.lockKey(lease.resourceKey)],
          [lease.token],
        ),
      );

      if (result === -1) {
        return err({
          code: 'NOT_FOUND',
          message: `No active lock found for "${lease.resourceKey}"`,
          retryable: false,
          details: { provider: this.providerName },
        });
      }
      if (result === 0) {
        return err({
          code: 'FORBIDDEN',
          message: `Fencing token mismatch for lock "${lease.resourceKey}"`,
          retryable: false,
          details: { provider: this.providerName },
        });
      }

      return ok(undefined);
    } catch (error) {
      return err(
        mapRedisError(error, `Failed to release lock "${lease.resourceKey}"`, this.providerName),
      );
    }
  }

  public async isLocked(resourceKey: string): Promise<Result<boolean, DataAccessError>> {
    if (!resourceKey.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'resourceKey must not be empty',
        retryable: false,
        details: { provider: this.providerName },
      });
    }
    try {
      const exists = await this.client.exists(this.lockKey(resourceKey));
      return ok(exists > 0);
    } catch (error) {
      return err(
        mapRedisError(error, `Failed to check lock "${resourceKey}"`, this.providerName),
      );
    }
  }
}
