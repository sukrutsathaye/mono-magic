/**
 * Options supported by {@link RedisClientLike.set}.
 */
export interface RedisSetCommandOptions {
  /** Expiration in seconds (`EX`). */
  readonly ex?: number;
  /** Expiration in milliseconds (`PX`). */
  readonly px?: number;
  /** Only set the key if it does not already exist (`NX`). */
  readonly nx?: boolean;
}

/**
 * Minimal structural Redis/Valkey client contract compatible with `ioredis`,
 * `node-redis`, and {@link InMemoryRedisClient}.
 */
export interface RedisClientLike {
  /** Fetches the string value stored at `key`, or `null` if absent/expired. */
  get(key: string): Promise<string | null>;
  /**
   * Stores `value` at `key` with optional TTL/NX flags.
   * Returns `'OK'` when written, or `null` when `nx` prevented overwriting.
   */
  set(key: string, value: string, options?: RedisSetCommandOptions): Promise<'OK' | null>;
  /** Deletes one or more keys and returns the number of removed keys. */
  del(...keys: ReadonlyArray<string>): Promise<number>;
  /** Returns `1` if `key` exists and has not expired, otherwise `0`. */
  exists(key: string): Promise<number>;
  /**
   * Returns remaining time-to-live in milliseconds, `-1` if no expiry is set,
   * or `-2` if the key does not exist.
   */
  pttl(key: string): Promise<number>;
  /** Returns all keys matching a glob `pattern` (e.g., `'app:*'`). */
  keys(pattern: string): Promise<ReadonlyArray<string>>;
  /**
   * Executes an atomic Lua script against `keys` and `args`.
   * Used by {@link RedisDistributedLock} for fencing-token-checked renew/release.
   */
  eval(
    script: string,
    keys: ReadonlyArray<string>,
    args: ReadonlyArray<string>,
  ): Promise<unknown>;
}

/**
 * Configuration options shared by Redis/Valkey data-access providers.
 */
export interface RedisProviderOptions {
  /** Optional key namespace prefix (e.g., `'mm:cache:'`). */
  readonly keyPrefix?: string;
  /** Optional default TTL in seconds when not specified on `set()`. */
  readonly defaultTtlSeconds?: number;
  /** Optional provider label attached to {@link DataAccessError} envelopes. */
  readonly providerName?: string;
}
