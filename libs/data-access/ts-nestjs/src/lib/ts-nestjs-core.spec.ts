import type { ICacheProvider, IDistributedLock } from '@mono-magic/data-access-ts-interfaces';
import {
  expectOk,
  runAuthProviderContractTests,
  runCacheProviderContractTests,
  runDataRepositoryContractTests,
  runDistributedLockContractTests,
  type ContractTestEntity,
} from '@mono-magic/data-access-ts-interfaces/testing';
import { describe, expect, it } from 'vitest';
import {
  NEST_AUTH_PROVIDER,
  NEST_JWT_GUARD,
  NestAuthModule,
  NestAuthProvider,
  NestJwtAuthGuard,
  PassportStrategyRegistry,
  signHs256Jwt,
  verifyHs256Jwt,
  type NestExecutionContextLike,
  type NestHttpRequestLike,
} from '../auth.js';
import {
  HealthCheckService,
  InMemoryTelemetryTracer,
  NEST_CONFIG_SERVICE,
  NestConfigModule,
  NestConfigService,
  mapNestError,
  type NestFactoryProvider,
  type NestValueProvider,
} from '../core.js';
import {
  InMemoryPrismaDelegate,
  NEST_PRISMA_CLIENT,
  NestPrismaModule,
  NestPrismaRepository,
} from '../prisma.js';
import {
  NEST_CACHE_PROVIDER,
  NEST_DISTRIBUTED_LOCK,
  NestRedisModule,
} from '../redis.js';

// Shared Liskov Substitution Contract Compliance Suites
runAuthProviderContractTests(
  async () => new NestAuthProvider({ jwtSecret: 'super-secret-contract-key' }),
);

runDataRepositoryContractTests(
  async () => new NestPrismaRepository<ContractTestEntity>(new InMemoryPrismaDelegate(), 'item'),
);

runCacheProviderContractTests(async () => {
  const mod = NestRedisModule.forRoot({ keyPrefix: 'nest:cache:' });
  const cacheProvider = mod.providers?.find(
    (p): p is NestValueProvider<ICacheProvider> => p.provide === NEST_CACHE_PROVIDER,
  );
  if (!cacheProvider) throw new Error('Missing NEST_CACHE_PROVIDER');
  return cacheProvider.useValue;
});

runDistributedLockContractTests(async () => {
  const mod = NestRedisModule.forRoot({ lockKeyPrefix: 'nest:lock:' });
  const lockProvider = mod.providers?.find(
    (p): p is NestValueProvider<IDistributedLock> => p.provide === NEST_DISTRIBUTED_LOCK,
  );
  if (!lockProvider) throw new Error('Missing NEST_DISTRIBUTED_LOCK');
  return lockProvider.useValue;
});

describe('NestJS core module (Config, Health, OTel, Error Mapping)', () => {
  it('reads typed config values, defaults, and validates required keys', () => {
    const config = new NestConfigService({
      source: { PORT: '4000', DEBUG: 'true', BAD_NUM: 'nope' },
      defaults: { HOST: '127.0.0.1' },
    });

    expect(config.get('HOST')).toBe('127.0.0.1');
    expect(expectOk(config.getOrFail('PORT'))).toBe('4000');
    expect(expectOk(config.getNumber('PORT'))).toBe(4000);
    expect(expectOk(config.getNumber('MISSING_NUM', 3000))).toBe(3000);
    expect(config.getBoolean('DEBUG')).toBe(true);
    expect(config.getBoolean('UNSET_BOOL', false)).toBe(false);

    expect(config.getOrFail('MISSING').ok).toBe(false);
    expect(config.getNumber('BAD_NUM').ok).toBe(false);
    expect(config.getNumber('MISSING_NUM').ok).toBe(false);
    expect(config.validate(['PORT', 'HOST']).ok).toBe(true);
    expect(config.validate(['PORT', 'MISSING']).ok).toBe(false);

    const dynMod = NestConfigModule.forRoot({
      source: { APP_ENV: 'test' },
      requiredKeys: ['APP_ENV'],
    });
    expect(dynMod.global).toBe(true);
    expect(dynMod.exports).toContain(NEST_CONFIG_SERVICE);
    expect(() =>
      NestConfigModule.forRoot({ source: {}, requiredKeys: ['REQUIRED_SECRET'] }),
    ).toThrow(/REQUIRED_SECRET/);
  });

  it('aggregates health indicators and records OTel spans', async () => {
    const health = new HealthCheckService()
      .register('db', async () => ({ healthy: true, details: { pool: 4 } }))
      .register('redis', async () => ({ healthy: false, details: { reason: 'reconnecting' } }))
      .register('broker', async () => {
        throw new Error('ECONNREFUSED');
      });

    const report = await health.check();
    expect(report.status).toBe('error');
    expect(report.indicators.map((i) => i.status)).toEqual(['up', 'down', 'down']);

    const tracer = new InMemoryTelemetryTracer();
    const okVal = await tracer.withSpan('db.query', { table: 'users' }, async () => 42);
    expect(okVal).toBe(42);
    await expect(
      tracer.withSpan('db.fail', { table: 'users' }, async () => {
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    expect(tracer.getSpans().map((s) => s.status)).toEqual(['ok', 'error']);
  });

  it('maps NestJS/ORM errors into canonical DataAccessError codes', () => {
    expect(mapNestError(new Error('ETIMEDOUT'), 'op').code).toBe('TIMEOUT');
    expect(mapNestError(new Error('ECONNREFUSED'), 'op').code).toBe('UNAVAILABLE');
    expect(mapNestError(new Error('Invalid JWT'), 'op').code).toBe('UNAUTHORIZED');
    expect(mapNestError(new Error('Forbidden resource'), 'op').code).toBe('FORBIDDEN');
    expect(mapNestError(new Error('Unique constraint conflict'), 'op').code).toBe('CONFLICT');
    expect(mapNestError(new Error('P2025 record not found'), 'op').code).toBe('NOT_FOUND');
    expect(mapNestError(new Error('Validation failed'), 'op').code).toBe('VALIDATION');
    expect(mapNestError('unknown failure', 'op').code).toBe('INTERNAL');
  });
});

describe('NestJS Auth Guards, Passport Registry, Prisma & Redis Dynamic Modules', () => {
  it('enforces JWT bearer auth and RBAC roles in NestJwtAuthGuard', async () => {
    const auth = new NestAuthProvider({ jwtSecret: 'guard-secret' });
    const session = expectOk(
      await auth.signInWithOAuth('google', { loginHint: 'dev@mono-magic.dev' }),
    );
    expect(expectOk(await auth.signInWithGitHub()).user.email).toContain('github');

    const makeCtx = (headers: Record<string, string | undefined>): {
      ctx: NestExecutionContextLike;
      req: NestHttpRequestLike;
    } => {
      const req: NestHttpRequestLike = { headers };
      return {
        req,
        ctx: { switchToHttp: () => ({ getRequest: () => req as never }) },
      };
    };

    const guard = new NestJwtAuthGuard(auth, ['user']);
    const valid = makeCtx({ authorization: `Bearer ${session.accessToken}` });
    expect(await guard.canActivate(valid.ctx)).toBe(true);
    expect(valid.req.user?.email).toBe('dev@mono-magic.dev');

    const adminGuard = new NestJwtAuthGuard(auth, ['admin']);
    expect(await adminGuard.canActivate(valid.ctx)).toBe(false);

    expect(await guard.canActivate(makeCtx({}).ctx)).toBe(false);
    expect(await guard.canActivate(makeCtx({ authorization: 'Bearer   ' }).ctx)).toBe(false);
    expect(await guard.canActivate(makeCtx({ authorization: 'Bearer invalid.jwt.token' }).ctx)).toBe(
      false,
    );

    // Auth error branches: validation, duplicate signup, bad password, revoked refresh, malformed JWT
    expect((await auth.signUpWithEmail({ email: '', password: '' })).ok).toBe(false);
    expectOk(await auth.signUpWithEmail({ email: 'dup@test.dev', password: 'pw1' }));
    expect((await auth.signUpWithEmail({ email: 'dup@test.dev', password: 'pw1' })).ok).toBe(false);
    expect((await auth.signInWithEmail({ email: 'dup@test.dev', password: 'wrong' })).ok).toBe(
      false,
    );
    expect((await auth.refreshToken('non-existent-rt')).ok).toBe(false);
    expectOk(await auth.signOut());
    expect((await auth.refreshToken()).ok).toBe(false);

    // Expired & malformed JWTs
    expect(verifyHs256Jwt('not-a-jwt', 's').ok).toBe(false);
    const expired = signHs256Jwt({ sub: 'u1', exp: Math.floor(Date.now() / 1000) - 10 }, 's');
    expect(verifyHs256Jwt(expired, 's').ok).toBe(false);
    const noSub = signHs256Jwt({ email: 'x@y.z' }, 'guard-secret');
    expect((await auth.verifyToken(noSub)).ok).toBe(false);

    // Passport strategy registry
    const registry = new PassportStrategyRegistry().register({
      name: 'jwt',
      validate: async (tok) => {
        const res = await auth.verifyToken(tok);
        return res.ok ? res.value : null;
      },
    });
    expect(registry.listNames()).toEqual(['jwt']);
    expect(await registry.get('jwt')?.validate(session.accessToken)).toMatchObject({
      email: 'dev@mono-magic.dev',
    });
  });

  it('supports all Prisma filter operators, sorting, pagination, and transaction rollback', async () => {
    const delegate = new InMemoryPrismaDelegate<ContractTestEntity>();
    const repo = new NestPrismaRepository<ContractTestEntity>(delegate, 'score_item');

    expectOk(await repo.create({ id: 'a', name: 'Alpha', score: 10 }));
    expectOk(await repo.create({ id: 'b', name: 'Beta', score: 20 }));
    expectOk(await repo.create({ id: 'c', name: 'Gamma', score: 30 }));

    // Duplicate create & missing update/delete
    expect((await repo.create({ id: 'a', name: 'Dup', score: 1 })).ok).toBe(false);
    expect((await repo.update('missing', { score: 99 })).ok).toBe(false);
    expect((await repo.delete('missing')).ok).toBe(false);

    // Exercise every FilterOperator + descending sort
    expect(
      expectOk(
        await repo.findMany({
          filters: [
            { field: 'score', operator: 'gte', value: 10 },
            { field: 'score', operator: 'lte', value: 30 },
            { field: 'score', operator: 'gt', value: 5 },
            { field: 'score', operator: 'lt', value: 35 },
            { field: 'id', operator: 'neq', value: 'z' },
            { field: 'id', operator: 'in', value: ['a', 'b', 'c'] },
            { field: 'name', operator: 'contains', value: 'a' },
          ],
          sort: [{ field: 'score', direction: 'desc' }],
          limit: 2,
          offset: 0,
        }),
      ).items.map((i) => i.id),
    ).toEqual(['c', 'b']);

    // Transaction rollback on returned Err & thrown exception
    const rolledBack = await repo.transaction(async (tx) => {
      expectOk(await tx.create({ id: 'tx1', name: 'Temp', score: 50 }));
      return { ok: false as const, error: { code: 'CONFLICT' as const, message: 'abort', retryable: false } };
    });
    expect(rolledBack.ok).toBe(false);
    expect(expectOk(await repo.findById('tx1'))).toBeNull();

    const threw = await repo.transaction(async (tx) => {
      expectOk(await tx.create({ id: 'tx2', name: 'Temp2', score: 60 }));
      throw new Error('boom');
    });
    expect(threw.ok).toBe(false);
    expect(expectOk(await repo.findById('tx2'))).toBeNull();
  });

  it('builds synchronous and asynchronous NestDynamicModules for Auth, Prisma, and Redis', async () => {
    const syncAuth = NestAuthModule.forRoot({ jwtSecret: 's1' });
    expect(syncAuth.exports).toContain(NEST_AUTH_PROVIDER);
    expect(syncAuth.exports).toContain(NEST_JWT_GUARD);

    const asyncAuth = NestAuthModule.forRootAsync({
      useFactory: () => ({ jwtSecret: 's2' }),
    });
    const authFactory = asyncAuth.providers?.find(
      (p): p is NestFactoryProvider => p.provide === NEST_AUTH_PROVIDER,
    );
    const guardFactory = asyncAuth.providers?.find(
      (p): p is NestFactoryProvider => p.provide === NEST_JWT_GUARD,
    );
    const createdAuth = authFactory?.useFactory({ jwtSecret: 's2' });
    expect(createdAuth).toBeInstanceOf(NestAuthProvider);
    expect(guardFactory?.useFactory(createdAuth)).toBeInstanceOf(NestJwtAuthGuard);

    const syncPrisma = NestPrismaModule.forRoot({ databaseUrl: 'postgres://localhost/db' }, {});
    expect(syncPrisma.exports).toContain(NEST_PRISMA_CLIENT);
    const asyncPrisma = NestPrismaModule.forRootAsync({
      useFactory: () => ({ databaseUrl: 'postgres://localhost/db' }),
    });
    expect(asyncPrisma.providers?.length).toBe(1);

    const asyncRedis = NestRedisModule.forRootAsync({
      useFactory: () => ({ keyPrefix: 'async:', lockKeyPrefix: 'async-lock:' }),
    });
    expect(asyncRedis.exports).toContain(NEST_CACHE_PROVIDER);
    expect(asyncRedis.exports).toContain(NEST_DISTRIBUTED_LOCK);
    const redisClientFactory = asyncRedis.providers?.find(
      (p): p is NestFactoryProvider => p.provide === Symbol.for('mono-magic:nestjs:redis-client'),
    );
    const cacheFactory = asyncRedis.providers?.find(
      (p): p is NestFactoryProvider => p.provide === NEST_CACHE_PROVIDER,
    );
    const lockFactory = asyncRedis.providers?.find(
      (p): p is NestFactoryProvider => p.provide === NEST_DISTRIBUTED_LOCK,
    );
    const memClient = redisClientFactory?.useFactory({});
    expect(cacheFactory?.useFactory(memClient, {})).toBeDefined();
    expect(lockFactory?.useFactory(memClient, {})).toBeDefined();
  });
});
