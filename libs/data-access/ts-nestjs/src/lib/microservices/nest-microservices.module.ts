import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import type { NestDynamicModule } from '../core/nest-di.types.js';
import { mapNestError } from '../core/nest-health-otel.js';

/**
 * Supported NestJS microservice transport protocols.
 */
export type MicroserviceTransport = 'GRPC' | 'KAFKA' | 'NATS' | 'REDIS' | 'TCP';

/**
 * Registration configuration for a NestJS microservice client proxy.
 */
export interface MicroserviceClientRegistration {
  readonly name: string;
  readonly transport: MicroserviceTransport;
  readonly options: Readonly<Record<string, unknown>>;
}

/**
 * Returns the DI injection token for a registered microservice client.
 */
export function getMicroserviceClientToken(name: string): symbol {
  return Symbol.for(`mono-magic:nestjs:microservice:${name}`);
}

/**
 * Structural NestJS `ClientProxy` contract supporting request-response (`send`)
 * and event-driven (`emit`) messaging patterns.
 */
export interface NestClientProxyLike {
  readonly name: string;
  readonly transport: MicroserviceTransport;
  send<TResponse, TRequest = unknown>(
    pattern: string,
    payload: TRequest,
  ): Promise<Result<TResponse, DataAccessError>>;
  emit<TRequest = unknown>(
    pattern: string,
    payload: TRequest,
  ): Promise<Result<void, DataAccessError>>;
}

/**
 * In-memory NestJS `ClientProxy` for hermetic testing of gRPC/Kafka/NATS/Redis/TCP flows.
 */
export class InMemoryMicroserviceClient implements NestClientProxyLike {
  public readonly name: string;
  public readonly transport: MicroserviceTransport;
  private readonly messageHandlers = new Map<string, (payload: unknown) => Promise<unknown>>();
  private readonly eventListeners = new Map<string, Set<(payload: unknown) => Promise<void> | void>>();

  public constructor(name: string, transport: MicroserviceTransport) {
    this.name = name;
    this.transport = transport;
  }

  /** Registers a `@MessagePattern(pattern)` request-response handler. */
  public registerMessageHandler<TRequest, TResponse>(
    pattern: string,
    handler: (payload: TRequest) => Promise<TResponse> | TResponse,
  ): this {
    this.messageHandlers.set(pattern, async (payload) => handler(payload as TRequest));
    return this;
  }

  /** Registers an `@EventPattern(pattern)` fire-and-forget subscriber. */
  public registerEventHandler<TRequest>(
    pattern: string,
    handler: (payload: TRequest) => Promise<void> | void,
  ): this {
    let listeners = this.eventListeners.get(pattern);
    if (!listeners) {
      listeners = new Set();
      this.eventListeners.set(pattern, listeners);
    }
    listeners.add((payload) => handler(payload as TRequest));
    return this;
  }

  public async send<TResponse, TRequest = unknown>(
    pattern: string,
    payload: TRequest,
  ): Promise<Result<TResponse, DataAccessError>> {
    const handler = this.messageHandlers.get(pattern);
    if (!handler) {
      return err({
        code: 'NOT_FOUND',
        message: `No handler registered for message pattern "${pattern}" on ${this.name}`,
        retryable: false,
      });
    }
    try {
      const response = (await handler(payload)) as TResponse;
      return ok(response);
    } catch (error) {
      return err(
        mapNestError(error, `Microservice send "${pattern}" failed`, `nestjs-${this.transport.toLowerCase()}`),
      );
    }
  }

  public async emit<TRequest = unknown>(
    pattern: string,
    payload: TRequest,
  ): Promise<Result<void, DataAccessError>> {
    const listeners = this.eventListeners.get(pattern);
    if (!listeners || listeners.size === 0) {
      return ok(undefined);
    }
    try {
      for (const listener of listeners) {
        await listener(payload);
      }
      return ok(undefined);
    } catch (error) {
      return err(
        mapNestError(error, `Microservice emit "${pattern}" failed`, `nestjs-${this.transport.toLowerCase()}`),
      );
    }
  }
}

/**
 * Dynamic NestJS Microservices module modeled after `@nestjs/microservices`'s `ClientsModule`.
 */
export class NestMicroservicesModule {
  public static register(
    clients: ReadonlyArray<MicroserviceClientRegistration>,
  ): NestDynamicModule {
    const providers = clients.map((cfg) => ({
      provide: getMicroserviceClientToken(cfg.name),
      useValue: new InMemoryMicroserviceClient(cfg.name, cfg.transport),
    }));
    const exports = clients.map((cfg) => getMicroserviceClientToken(cfg.name));
    return {
      module: NestMicroservicesModule,
      providers,
      exports,
    };
  }
}
