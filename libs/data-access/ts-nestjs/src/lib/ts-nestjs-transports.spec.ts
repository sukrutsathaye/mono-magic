import {
  expectOk,
  runRealtimeProviderContractTests,
} from '@mono-magic/data-access-ts-interfaces/testing';
import { describe, expect, it } from 'vitest';
import type { NestFactoryProvider, NestValueProvider } from '../core.js';
import {
  GraphQLResolverRegistry,
  NEST_GRAPHQL_OPTIONS,
  NEST_GRAPHQL_RESOLVERS,
  NestGraphQLModule,
} from '../graphql.js';
import {
  InMemoryMicroserviceClient,
  NestMicroservicesModule,
  getMicroserviceClientToken,
} from '../microservices.js';
import {
  InMemoryBullQueue,
  NestQueuesModule,
  getQueueToken,
} from '../queues.js';
import {
  NEST_OPENAPI_DOCUMENT,
  NestSwaggerModule,
  OpenApiDocumentBuilder,
  createScalarReferenceHtml,
} from '../swagger.js';
import {
  NEST_WS_GATEWAY,
  NestWebSocketGateway,
  NestWebSocketsModule,
} from '../ws.js';

// Shared Liskov Substitution compliance suite for IRealtimeProvider via NestWebSocketGateway
runRealtimeProviderContractTests(async () => new NestWebSocketGateway({ namespace: '/realtime' }));

describe('NestJS GraphQL & Swagger/Scalar Modules', () => {
  it('configures NestGraphQLModule (sync & async) and resolves registered fields', async () => {
    const syncMod = NestGraphQLModule.forRoot({ autoSchemaFile: true });
    expect(syncMod.exports).toContain(NEST_GRAPHQL_OPTIONS);
    expect(syncMod.exports).toContain(NEST_GRAPHQL_RESOLVERS);

    const asyncMod = NestGraphQLModule.forRootAsync({
      useFactory: () => ({ autoSchemaFile: 'schema.gql', playground: true }),
    });
    const optsFactory = asyncMod.providers?.find(
      (p): p is NestFactoryProvider => p.provide === NEST_GRAPHQL_OPTIONS,
    );
    expect(optsFactory?.useFactory({ autoSchemaFile: 'schema.gql', playground: true })).toMatchObject({
      path: '/graphql',
      playground: true,
    });

    const registry = new GraphQLResolverRegistry().register({
      typeName: 'Query',
      fieldName: 'health',
      resolve: () => 'ok',
    });
    expect(registry.listFields()).toEqual(['Query.health']);
    expect(await registry.get('Query', 'health')?.resolve({})).toBe('ok');
  });

  it('builds OpenAPI 3.1 documents and renders Scalar API reference HTML', () => {
    const doc = new OpenApiDocumentBuilder()
      .setTitle('Reflective Learning API')
      .setDescription('Contract-first NestJS gateway')
      .setVersion('2.0.0')
      .addServer('https://api.mono-magic.dev', 'Production')
      .addTag('topics', 'Study topics')
      .addBearerAuth()
      .build();

    expect(doc.openapi).toBe('3.1.0');
    expect(doc.info.title).toBe('Reflective Learning API');
    expect(doc.components.securitySchemes['bearer']).toBeDefined();

    const swaggerMod = NestSwaggerModule.forRoot({ document: doc });
    expect(swaggerMod.exports).toContain(NEST_OPENAPI_DOCUMENT);

    const html = createScalarReferenceHtml('/openapi.json', 'Reflective API');
    expect(html).toContain('data-url="/openapi.json"');
    expect(html).toContain('@scalar/api-reference');
  });
});

describe('NestJS BullMQ Queues, WebSocket Gateway & Microservices Modules', () => {
  it('enqueues, retries, completes, and dead-letters jobs in InMemoryBullQueue', async () => {
    const rootMod = NestQueuesModule.forRoot({ connectionUrl: 'redis://localhost:6379' });
    expect(rootMod.providers?.length).toBe(1);

    const queueMod = NestQueuesModule.registerQueue<{ readonly id: string }>('emails');
    const token = getQueueToken('emails');
    const provider = queueMod.providers?.find(
      (p): p is NestValueProvider<InMemoryBullQueue<{ readonly id: string }>> =>
        p.provide === token,
    );
    const queue = provider!.useValue;

    expect((await queue.add('  ', { id: '0' })).ok).toBe(false);
    expect(expectOk(await queue.processNext(async () => undefined))).toBeNull();

    // Retries once then succeeds on attempt 2
    expectOk(await queue.add('send-welcome', { id: 'u1' }, { attempts: 2 }));
    let calls = 0;
    const firstTry = expectOk(
      await queue.processNext(async () => {
        calls += 1;
        if (calls === 1) throw new Error('ETIMEDOUT');
      }),
    );
    expect(firstTry?.status).toBe('waiting');
    const secondTry = expectOk(
      await queue.processNext(async () => {
        calls += 1;
      }),
    );
    expect(secondTry?.status).toBe('completed');

    // Exhausts attempts -> failed (dead letter)
    expectOk(await queue.add('bad-job', { id: 'u2' }, { attempts: 1 }));
    const dead = await queue.processNext(async () => {
      throw new Error('permanent failure');
    });
    expect(dead.ok).toBe(false);
    expect(await queue.getCounts()).toEqual({ waiting: 0, completed: 1, failed: 1 });
  });

  it('tracks WebSocket presence and validates channel/event inputs', async () => {
    const wsMod = NestWebSocketsModule.forRoot({ namespace: '/live' });
    expect(wsMod.exports).toContain(NEST_WS_GATEWAY);
    const gwProvider = wsMod.providers?.find(
      (p): p is NestValueProvider<NestWebSocketGateway> => p.provide === NEST_WS_GATEWAY,
    );
    const gw = gwProvider!.useValue;

    expect((await gw.publish('', 'ev', {})).ok).toBe(false);
    expect((await gw.subscribe('', () => undefined)).ok).toBe(false);

    gw.trackPresence('room:1', 'u1', 'online', { role: 'host' });
    expect(expectOk(await gw.presence('room:1')).length).toBe(1);
    gw.leavePresence('room:1', 'u1');
    expect(expectOk(await gw.presence('room:1'))).toEqual([]);
  });

  it('registers microservice clients and routes send() and emit() patterns', async () => {
    const msMod = NestMicroservicesModule.register([
      { name: 'TELEMETRY_SVC', transport: 'GRPC', options: { url: '0.0.0.0:50051' } },
      { name: 'EVENTS_BUS', transport: 'KAFKA', options: { brokers: ['localhost:9092'] } },
    ]);
    const token = getMicroserviceClientToken('TELEMETRY_SVC');
    const clientProvider = msMod.providers?.find(
      (p): p is NestValueProvider<InMemoryMicroserviceClient> => p.provide === token,
    );
    const client = clientProvider!.useValue;

    // Missing pattern returns NOT_FOUND
    const missing = await client.send('unknown.cmd', {});
    expect(!missing.ok && missing.error.code).toBe('NOT_FOUND');

    client.registerMessageHandler<{ readonly n: number }, { readonly doubled: number }>(
      'math.double',
      (req) => ({ doubled: req.n * 2 }),
    );
    expect(expectOk(await client.send<{ doubled: number }>('math.double', { n: 21 }))).toEqual({
      doubled: 42,
    });

    client.registerMessageHandler('math.fail', () => {
      throw new Error('ETIMEDOUT');
    });
    const failed = await client.send('math.fail', {});
    expect(!failed.ok && failed.error.code).toBe('TIMEOUT');

    const events: unknown[] = [];
    expectOk(await client.emit('unheard.event', { x: 1 }));
    client.registerEventHandler('order.created', (payload) => {
      events.push(payload);
    });
    expectOk(await client.emit('order.created', { orderId: 'o1' }));
    expect(events).toEqual([{ orderId: 'o1' }]);

    client.registerEventHandler('order.boom', () => {
      throw new Error('ECONNREFUSED');
    });
    const emitFail = await client.emit('order.boom', {});
    expect(!emitFail.ok && emitFail.error.code).toBe('UNAVAILABLE');
  });
});
