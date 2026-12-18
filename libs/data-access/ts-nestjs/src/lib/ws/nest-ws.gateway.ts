import {
  BaseRealtimeProvider,
  type DataAccessError,
  type PresenceState,
  type RealtimeEnvelope,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import {
  ConfigurableModuleBuilder,
  type NestDynamicModule,
} from '../core/nest-di.types.js';

/**
 * Injection token for {@link NestWebSocketGateway}.
 */
export const NEST_WS_GATEWAY = Symbol.for('mono-magic:nestjs:ws-gateway');

/**
 * Configuration options for {@link NestWebSocketsModule}.
 */
export interface NestWebSocketsOptions {
  readonly namespace?: string;
  readonly corsOrigin?: string | ReadonlyArray<string>;
}

/**
 * NestJS WebSocket Gateway adapter implementing {@link BaseRealtimeProvider} (`IRealtimeProvider`)
 * with channel pub/sub fan-out and presence tracking.
 */
export class NestWebSocketGateway extends BaseRealtimeProvider {
  public readonly namespace: string;
  private readonly channels = new Map<string, Set<(msg: RealtimeEnvelope<unknown>) => void>>();
  private readonly presenceMap = new Map<string, Map<string, PresenceState>>();

  public constructor(options?: NestWebSocketsOptions) {
    super();
    this.namespace = options?.namespace ?? '/';
  }

  public async publish<TPayload>(
    channel: string,
    event: string,
    payload: TPayload,
  ): Promise<Result<void, DataAccessError>> {
    if (!channel.trim() || !event.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'channel and event must not be empty',
        retryable: false,
      });
    }
    const envelope: RealtimeEnvelope<TPayload> = {
      channel,
      event,
      payload,
      sentAtEpochMs: Date.now(),
    };
    const listeners = this.channels.get(channel);
    if (listeners) {
      for (const listener of listeners) {
        listener(envelope);
      }
    }
    return ok(undefined);
  }

  public async subscribe<TPayload>(
    channel: string,
    listener: (message: RealtimeEnvelope<TPayload>) => void,
  ): Promise<Result<() => Promise<void>, DataAccessError>> {
    if (!channel.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'channel must not be empty',
        retryable: false,
      });
    }
    let listeners = this.channels.get(channel);
    if (!listeners) {
      listeners = new Set();
      this.channels.set(channel, listeners);
    }
    const wrapped = (msg: RealtimeEnvelope<unknown>): void => {
      listener(msg as RealtimeEnvelope<TPayload>);
    };
    listeners.add(wrapped);

    return ok(async () => {
      listeners?.delete(wrapped);
      if (listeners && listeners.size === 0) {
        this.channels.delete(channel);
      }
    });
  }

  /** Tracks or updates a participant's presence state on `channel`. */
  public trackPresence(
    channel: string,
    userId: string,
    status = 'online',
    metadata?: Readonly<Record<string, unknown>>,
  ): void {
    let room = this.presenceMap.get(channel);
    if (!room) {
      room = new Map();
      this.presenceMap.set(channel, room);
    }
    room.set(userId, {
      userId,
      status,
      updatedAtEpochMs: Date.now(),
      metadata,
    });
  }

  /** Removes a participant's presence entry from `channel`. */
  public leavePresence(channel: string, userId: string): void {
    const room = this.presenceMap.get(channel);
    room?.delete(userId);
    if (room && room.size === 0) {
      this.presenceMap.delete(channel);
    }
  }

  public async presence(
    channel: string,
  ): Promise<Result<ReadonlyArray<PresenceState>, DataAccessError>> {
    const room = this.presenceMap.get(channel);
    return ok(room ? Array.from(room.values()) : []);
  }
}

const wsBuilder = new ConfigurableModuleBuilder<NestWebSocketsOptions>('websockets');

/**
 * Dynamic NestJS WebSockets module providing {@link NestWebSocketGateway}.
 */
export class NestWebSocketsModule {
  public static forRoot(options: NestWebSocketsOptions = {}): NestDynamicModule {
    const gateway = new NestWebSocketGateway(options);
    return wsBuilder.buildDynamicModule(
      NestWebSocketsModule,
      options,
      [{ provide: NEST_WS_GATEWAY, useValue: gateway }],
      [NEST_WS_GATEWAY],
    );
  }
}
