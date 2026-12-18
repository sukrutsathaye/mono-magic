import {
  InMemoryRedisClient,
  RedisCacheProvider,
  RedisDistributedLock,
  type RedisClientLike,
  type RedisProviderOptions,
} from '@mono-magic/data-access-ts-redis';
import {
  ConfigurableModuleBuilder,
  type NestAsyncModuleOptions,
  type NestDynamicModule,
} from '../core/nest-di.types.js';

/**
 * Injection tokens for {@link NestRedisModule}.
 */
export const NEST_REDIS_CLIENT = Symbol.for('mono-magic:nestjs:redis-client');
export const NEST_CACHE_PROVIDER = Symbol.for('mono-magic:nestjs:cache-provider');
export const NEST_DISTRIBUTED_LOCK = Symbol.for('mono-magic:nestjs:distributed-lock');

/**
 * Configuration options for {@link NestRedisModule}.
 */
export interface NestRedisOptions extends RedisProviderOptions {
  /** Optional pre-configured Redis/Valkey client (defaults to {@link InMemoryRedisClient}). */
  readonly client?: RedisClientLike;
  /** Optional prefix for distributed locks (defaults to `'mm:lock:'`). */
  readonly lockKeyPrefix?: string;
}

const redisBuilder = new ConfigurableModuleBuilder<NestRedisOptions>('redis');

/**
 * Dynamic NestJS Redis module wrapping `@mono-magic/data-access-ts-redis`
 * (`RedisCacheProvider` and `RedisDistributedLock`).
 */
export class NestRedisModule {
  public static forRoot(options: NestRedisOptions = {}): NestDynamicModule {
    const client = options.client ?? new InMemoryRedisClient();
    const cache = new RedisCacheProvider(client, {
      keyPrefix: options.keyPrefix,
      defaultTtlSeconds: options.defaultTtlSeconds,
      providerName: options.providerName ?? 'nestjs-redis',
    });
    const lock = new RedisDistributedLock(client, {
      keyPrefix: options.lockKeyPrefix,
      providerName: options.providerName ?? 'nestjs-redis',
    });

    return redisBuilder.buildDynamicModule(
      NestRedisModule,
      options,
      [
        { provide: NEST_REDIS_CLIENT, useValue: client },
        { provide: NEST_CACHE_PROVIDER, useValue: cache },
        { provide: NEST_DISTRIBUTED_LOCK, useValue: lock },
      ],
      [NEST_REDIS_CLIENT, NEST_CACHE_PROVIDER, NEST_DISTRIBUTED_LOCK],
    );
  }

  public static forRootAsync(options: NestAsyncModuleOptions<NestRedisOptions>): NestDynamicModule {
    const optsToken = redisBuilder.getOptionsToken();
    return redisBuilder.buildAsyncDynamicModule(
      NestRedisModule,
      options,
      [
        {
          provide: NEST_REDIS_CLIENT,
          inject: [optsToken],
          useFactory: (resolved) =>
            (resolved as NestRedisOptions).client ?? new InMemoryRedisClient(),
        },
        {
          provide: NEST_CACHE_PROVIDER,
          inject: [NEST_REDIS_CLIENT, optsToken],
          useFactory: (client, resolved) =>
            new RedisCacheProvider(client as RedisClientLike, resolved as NestRedisOptions),
        },
        {
          provide: NEST_DISTRIBUTED_LOCK,
          inject: [NEST_REDIS_CLIENT, optsToken],
          useFactory: (client, resolved) => {
            const opts = resolved as NestRedisOptions;
            return new RedisDistributedLock(client as RedisClientLike, {
              keyPrefix: opts.lockKeyPrefix,
              providerName: opts.providerName ?? 'nestjs-redis',
            });
          },
        },
      ],
      [NEST_REDIS_CLIENT, NEST_CACHE_PROVIDER, NEST_DISTRIBUTED_LOCK],
    );
  }
}
