import {
  NestAuthModule,
  NestAuthProvider,
  NestJwtAuthGuard,
} from '@mono-magic/data-access-ts-nestjs/auth';
import {
  HealthCheckService,
  InMemoryTelemetryTracer,
  NEST_CONFIG_SERVICE,
  NestConfigModule,
  NestConfigService,
  type NestDynamicModule,
} from '@mono-magic/data-access-ts-nestjs/core';
import {
  GraphQLResolverRegistry,
  NestGraphQLModule,
} from '@mono-magic/data-access-ts-nestjs/graphql';
import {
  InMemoryMicroserviceClient,
  NestMicroservicesModule,
  getMicroserviceClientToken,
} from '@mono-magic/data-access-ts-nestjs/microservices';
import { NestRedisModule } from '@mono-magic/data-access-ts-nestjs/redis';
import {
  NestSwaggerModule,
  type OpenApiDocument,
  OpenApiDocumentBuilder,
} from '@mono-magic/data-access-ts-nestjs/swagger';
import {
  NestWebSocketGateway,
  NestWebSocketsModule,
} from '@mono-magic/data-access-ts-nestjs/ws';

/** Configuration options for bootstrapping the NestJS API Gateway BFF. */
export interface ApiGatewayOptions {
  /** Human-readable service name exposed in health & OpenAPI metadata. */
  readonly serviceName?: string;
  /** HS256 signing secret for JWT authentication. */
  readonly jwtSecret?: string;
  /** Default HTTP listen port. */
  readonly port?: number;
}

/** Bootstrapped NestJS BFF gateway container holding composed module singletons. */
export interface GatewayContext {
  readonly serviceName: string;
  readonly config: NestConfigService;
  readonly authProvider: NestAuthProvider;
  readonly authGuard: NestJwtAuthGuard;
  readonly health: HealthCheckService;
  readonly tracer: InMemoryTelemetryTracer;
  readonly graphqlResolvers: GraphQLResolverRegistry;
  readonly openApiDocument: OpenApiDocument;
  readonly wsGateway: NestWebSocketGateway;
  readonly telemetryClient: InMemoryMicroserviceClient;
  readonly modules: readonly NestDynamicModule[];
}

function findValueProvider<T>(mod: NestDynamicModule, token: unknown): T | undefined {
  for (const provider of mod.providers ?? []) {
    if ('useValue' in provider && provider.provide === token) {
      return provider.useValue as T;
    }
  }
  return undefined;
}

/**
 * Bootstraps the TypeScript NestJS API Gateway BFF composing REST, GraphQL,
 * WebSocket, Redis, Auth, Swagger/Scalar, and Microservice modules.
 */
export function bootstrapApiGateway(options: ApiGatewayOptions = {}): GatewayContext {
  const serviceName = options.serviceName ?? 'api-gateway';
  const jwtSecret = options.jwtSecret ?? 'mono-magic-gateway-dev-secret';
  const port = String(options.port ?? 3000);

  const configModule = NestConfigModule.forRoot({
    defaults: {
      PORT: port,
      SERVICE_NAME: serviceName,
    },
  });
  const config =
    findValueProvider<NestConfigService>(configModule, NEST_CONFIG_SERVICE) ??
    new NestConfigService({ defaults: { PORT: port, SERVICE_NAME: serviceName } });

  const authProvider = new NestAuthProvider({ jwtSecret });
  const authGuard = new NestJwtAuthGuard(authProvider);
  const authModule = NestAuthModule.forRoot({ jwtSecret });

  const redisModule = NestRedisModule.forRoot({
    keyPrefix: 'gateway:cache:',
    lockKeyPrefix: 'gateway:lock:',
  });

  const wsGateway = new NestWebSocketGateway();
  const wsModule = NestWebSocketsModule.forRoot({ namespace: '/realtime' });

  const telemetryClient = new InMemoryMicroserviceClient('TELEMETRY', 'GRPC');
  telemetryClient.registerMessageHandler('telemetry.ingest', (payload) => ({
    accepted: true,
    forwardedAt: new Date().toISOString(),
    payload,
  }));
  const microservicesModule = NestMicroservicesModule.register([
    {
      name: 'TELEMETRY',
      transport: 'GRPC',
      options: { url: '0.0.0.0:50051' },
    },
  ]);

  const graphqlResolvers = new GraphQLResolverRegistry();
  graphqlResolvers.register({
    typeName: 'Query',
    fieldName: 'gatewayInfo',
    resolve: () => ({
      service: serviceName,
      transports: ['REST', 'GraphQL', 'WebSocket'],
      telemetryClientToken: String(getMicroserviceClientToken('TELEMETRY')),
    }),
  });
  graphqlResolvers.register({
    typeName: 'Mutation',
    fieldName: 'broadcastMessage',
    resolve: async (args) => {
      const channel = typeof args['channel'] === 'string' ? args['channel'] : 'global';
      const event = typeof args['event'] === 'string' ? args['event'] : 'message';
      const published = await wsGateway.publish(channel, event, args['payload'] ?? {});
      return { delivered: published.ok, channel, event };
    },
  });
  const graphqlModule = NestGraphQLModule.forRoot({ autoSchemaFile: true });

  const openApiDocument = new OpenApiDocumentBuilder()
    .setTitle('Mono-Magic API Gateway (BFF)')
    .setVersion('1.0.0')
    .setDescription('Unified REST, GraphQL, and WebSocket BFF API Gateway for web & mobile clients.')
    .addBearerAuth()
    .addTag('Auth', 'JWT sign-up, sign-in, and identity endpoints')
    .addTag('GraphQL', 'Unified BFF GraphQL endpoint')
    .addTag('Realtime', 'WebSocket pub/sub and presence bridge')
    .addTag('Telemetry', 'Microservice telemetry forwarding')
    .build();
  const swaggerModule = NestSwaggerModule.forRoot({ document: openApiDocument });

  const health = new HealthCheckService();
  health.register('gateway', async () => ({ healthy: true, details: { service: serviceName } }));
  health.register('realtime', async () => ({ healthy: true, details: { namespace: '/realtime' } }));

  const tracer = new InMemoryTelemetryTracer();

  return {
    serviceName,
    config,
    authProvider,
    authGuard,
    health,
    tracer,
    graphqlResolvers,
    openApiDocument,
    wsGateway,
    telemetryClient,
    modules: [
      configModule,
      authModule,
      redisModule,
      wsModule,
      microservicesModule,
      graphqlModule,
      swaggerModule,
    ],
  };
}
