import type { RedisClientLike, RedisSetCommandOptions } from './redis-types.js';

interface MemoryRecord {
  value: string;
  expiresAtMs: number | null;
}

/**
 * Deterministic in-memory {@link RedisClientLike} emulator for hermetic unit
 * and contract compliance tests without requiring a running Redis/Valkey container.
 */
export class InMemoryRedisClient implements RedisClientLike {
  private readonly store = new Map<string, MemoryRecord>();
  private readonly now: () => number;

  public constructor(now: () => number = () => Date.now()) {
    this.now = now;
  }

  private getActive(key: string): MemoryRecord | undefined {
    const record = this.store.get(key);
    if (!record) {
      return undefined;
    }
    if (record.expiresAtMs !== null && this.now() >= record.expiresAtMs) {
      this.store.delete(key);
      return undefined;
    }
    return record;
  }

  public async get(key: string): Promise<string | null> {
    const record = this.getActive(key);
    return record ? record.value : null;
  }

  public async set(
    key: string,
    value: string,
    options?: RedisSetCommandOptions,
  ): Promise<'OK' | null> {
    if (options?.nx && this.getActive(key) !== undefined) {
      return null;
    }

    let expiresAtMs: number | null = null;
    if (options?.px !== undefined && options.px > 0) {
      expiresAtMs = this.now() + options.px;
    } else if (options?.ex !== undefined && options.ex > 0) {
      expiresAtMs = this.now() + options.ex * 1000;
    }

    this.store.set(key, { value, expiresAtMs });
    return 'OK';
  }

  public async del(...keys: ReadonlyArray<string>): Promise<number> {
    let removed = 0;
    for (const key of keys) {
      if (this.getActive(key) !== undefined) {
        this.store.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  public async exists(key: string): Promise<number> {
    return this.getActive(key) !== undefined ? 1 : 0;
  }

  public async pttl(key: string): Promise<number> {
    const record = this.getActive(key);
    if (!record) {
      return -2;
    }
    if (record.expiresAtMs === null) {
      return -1;
    }
    return Math.max(0, record.expiresAtMs - this.now());
  }

  public async keys(pattern: string): Promise<ReadonlyArray<string>> {
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    const regex = new RegExp(`^${escaped}$`);
    const matched: string[] = [];
    for (const key of Array.from(this.store.keys())) {
      if (this.getActive(key) !== undefined && regex.test(key)) {
        matched.push(key);
      }
    }
    return matched;
  }

  public async eval(
    script: string,
    keys: ReadonlyArray<string>,
    args: ReadonlyArray<string>,
  ): Promise<unknown> {
    const key = keys[0];
    const token = args[0];
    if (!key) {
      throw new Error('INVALID: Lua script requires at least one key');
    }

    const active = this.getActive(key);
    if (script.includes('pexpire')) {
      if (!active) {
        return -1;
      }
      if (active.value !== token) {
        return 0;
      }
      const ttlMs = Number(args[1]);
      if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
        throw new Error('INVALID: ttlMs must be positive');
      }
      active.expiresAtMs = this.now() + ttlMs;
      return 1;
    }

    if (script.includes('del')) {
      if (!active) {
        return -1;
      }
      if (active.value !== token) {
        return 0;
      }
      this.store.delete(key);
      return 1;
    }

    throw new Error('INVALID: Unsupported Lua script in InMemoryRedisClient');
  }
}
