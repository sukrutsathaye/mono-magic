import {
  expectOk,
  runCacheProviderContractTests,
  runDistributedLockContractTests,
} from '@mono-magic/data-access-ts-interfaces/testing';
import { describe, expect, it, vi } from 'vitest';
import { RedisCacheProvider } from './redis-cache.provider.js';
import { mapRedisError } from './redis-error.js';
import { RedisDistributedLock } from './redis-lock.provider.js';
import { InMemoryRedisClient } from './redis-memory-client.js';
import type { RedisClientLike } from './redis-types.js';

runCacheProviderContractTests(async () => new RedisCacheProvider(new InMemoryRedisClient()));
runDistributedLockContractTests(async () => new RedisDistributedLock(new InMemoryRedisClient()));

describe('RedisCacheProvider & InMemoryRedisClient edge cases', () => {
  it('expires cached entries after TTL elapses and isolates namespaces', async () => {
    let now = 1_000_000;
    const client = new InMemoryRedisClient(() => now);
    const cacheA = new RedisCacheProvider(client, { keyPrefix: 'appA:' });
    const cacheB = new RedisCacheProvider(client, { keyPrefix: 'appB:', defaultTtlSeconds: 10 });

    expectOk(await cacheA.set('greeting', 'hello', { ttlSeconds: 5 }));
    expectOk(await cacheB.set('greeting', 'world'));

    expect(expectOk(await cacheA.get<string>('greeting'))).toBe('hello');
    expect(expectOk(await cacheB.get<string>('greeting'))).toBe('world');
    expect(await client.pttl('appA:greeting')).toBe(5000);
    expect(await client.pttl('appA:missing')).toBe(-2);

    // Advance past cacheA TTL (5s), cacheB (10s) remains valid
    now += 6_000;
    expect(expectOk(await cacheA.get<string>('greeting'))).toBeNull();
    expect(expectOk(await cacheB.get<string>('greeting'))).toBe('world');
  });

  it('rejects negative ttlSeconds and blank keys across cache methods', async () => {
    const cache = new RedisCacheProvider(new InMemoryRedisClient());

    const neg = await cache.set('k', 'v', { ttlSeconds: -5 });
    expect(neg.ok).toBe(false);
    if (!neg.ok) expect(neg.error.code).toBe('VALIDATION');

    for (const res of [
      await cache.get(' '),
      await cache.delete(' '),
      await cache.exists(' '),
      await cache.getEntry(' '),
    ]) {
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.code).toBe('VALIDATION');
    }
  });

  it('expires distributed locks after ttlMs so another caller can acquire', async () => {
    let now = 2_000_000;
    const client = new InMemoryRedisClient(() => now);
    const lock = new RedisDistributedLock(client, { keyPrefix: 'locks:' });

    const first = expectOk(await lock.acquire('job:42', 1000));
    expect(expectOk(await lock.isLocked('job:42'))).toBe(true);

    now += 1500;
    expect(expectOk(await lock.isLocked('job:42'))).toBe(false);

    const expiredRenew = await lock.renew(first, 1000);
    expect(expiredRenew.ok).toBe(false);
    if (!expiredRenew.ok) expect(expiredRenew.error.code).toBe('NOT_FOUND');

    const second = expectOk(await lock.acquire('job:42', 1000));
    expect(second.token).not.toBe(first.token);
  });

  it('maps Redis client failures into canonical DataAccessError codes', async () => {
    expect(mapRedisError(new Error('Command timed out (ETIMEDOUT)'), 'get').code).toBe('TIMEOUT');
    expect(mapRedisError(new Error('connect ECONNREFUSED 127.0.0.1:6379'), 'get').code).toBe(
      'UNAVAILABLE',
    );
    expect(mapRedisError(new Error('NOAUTH Authentication required'), 'get').code).toBe(
      'UNAUTHORIZED',
    );
    expect(mapRedisError(new Error('NOPERM this user has no permissions'), 'get').code).toBe(
      'FORBIDDEN',
    );
    expect(mapRedisError(new Error('WRONGTYPE Operation against key'), 'get').code).toBe(
      'VALIDATION',
    );
    expect(mapRedisError('unexpected string failure', 'get').code).toBe('INTERNAL');

    const brokenClient: RedisClientLike = {
      get: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      set: vi.fn().mockRejectedValue(new Error('ETIMEDOUT')),
      del: vi.fn().mockRejectedValue(new Error('NOAUTH')),
      exists: vi.fn().mockRejectedValue(new Error('CLUSTERDOWN')),
      pttl: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      keys: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      eval: vi.fn().mockRejectedValue(new Error('NOPERM')),
    };

    const cache = new RedisCacheProvider(brokenClient);
    const lock = new RedisDistributedLock(brokenClient);

    const g = await cache.get('x');
    expect(!g.ok && g.error.code).toBe('UNAVAILABLE');
    const s = await cache.set('x', 1);
    expect(!s.ok && s.error.code).toBe('TIMEOUT');
    const d = await cache.delete('x');
    expect(!d.ok && d.error.code).toBe('UNAUTHORIZED');
    const ex = await cache.exists('x');
    expect(!ex.ok && ex.error.code).toBe('UNAVAILABLE');
    const st = await cache.getStats();
    expect(!st.ok && st.error.code).toBe('UNAVAILABLE');
    const cl = await cache.clear();
    expect(!cl.ok && cl.error.code).toBe('UNAVAILABLE');

    const acq = await lock.acquire('r', 1000);
    expect(!acq.ok && acq.error.code).toBe('TIMEOUT');
    const rn = await lock.renew(
      { resourceKey: 'r', token: 't', ttlMs: 1000, acquiredAt: new Date().toISOString() },
      1000,
    );
    expect(!rn.ok && rn.error.code).toBe('FORBIDDEN');
    const rl = await lock.release({
      resourceKey: 'r',
      token: 't',
      ttlMs: 1000,
      acquiredAt: new Date().toISOString(),
    });
    expect(!rl.ok && rl.error.code).toBe('FORBIDDEN');
    const il = await lock.isLocked('r');
    expect(!il.ok && il.error.code).toBe('UNAVAILABLE');
  });
});
