import { randomUUID } from 'node:crypto';
import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import {
  ConfigurableModuleBuilder,
  type NestDynamicModule,
} from '../core/nest-di.types.js';
import { mapNestError } from '../core/nest-health-otel.js';

/**
 * Returns the DI injection token for a named BullMQ queue.
 */
export function getQueueToken(queueName: string): symbol {
  return Symbol.for(`mono-magic:nestjs:queue:${queueName}`);
}

/**
 * Enqueue options modeled after BullMQ `JobsOptions`.
 */
export interface BullJobOptions {
  readonly jobId?: string;
  readonly attempts?: number;
  readonly delayMs?: number;
}

/**
 * Queued job envelope.
 */
export interface BullJob<TPayload = unknown> {
  readonly id: string;
  readonly name: string;
  readonly data: TPayload;
  readonly attemptsMade: number;
  readonly maxAttempts: number;
  readonly status: 'waiting' | 'completed' | 'failed';
  readonly errorMessage?: string;
}

/**
 * Structural BullMQ queue contract.
 */
export interface BullQueueLike<TPayload = unknown> {
  readonly name: string;
  add(
    jobName: string,
    data: TPayload,
    options?: BullJobOptions,
  ): Promise<Result<BullJob<TPayload>, DataAccessError>>;
  processNext(
    handler: (job: BullJob<TPayload>) => Promise<void>,
  ): Promise<Result<BullJob<TPayload> | null, DataAccessError>>;
  getCounts(): Promise<{
    readonly waiting: number;
    readonly completed: number;
    readonly failed: number;
  }>;
}

/**
 * Deterministic in-memory BullMQ queue emulator with retry & dead-letter tracking.
 */
export class InMemoryBullQueue<TPayload = unknown> implements BullQueueLike<TPayload> {
  public readonly name: string;
  private readonly waiting: Array<BullJob<TPayload>> = [];
  private readonly completed: Array<BullJob<TPayload>> = [];
  private readonly failed: Array<BullJob<TPayload>> = [];

  public constructor(name: string) {
    this.name = name;
  }

  public async add(
    jobName: string,
    data: TPayload,
    options?: BullJobOptions,
  ): Promise<Result<BullJob<TPayload>, DataAccessError>> {
    if (!jobName.trim()) {
      return err({
        code: 'VALIDATION',
        message: 'Queue jobName must not be empty',
        retryable: false,
      });
    }
    const job: BullJob<TPayload> = {
      id: options?.jobId ?? randomUUID(),
      name: jobName,
      data,
      attemptsMade: 0,
      maxAttempts: Math.max(1, options?.attempts ?? 1),
      status: 'waiting',
    };
    this.waiting.push(job);
    return ok(job);
  }

  public async processNext(
    handler: (job: BullJob<TPayload>) => Promise<void>,
  ): Promise<Result<BullJob<TPayload> | null, DataAccessError>> {
    const next = this.waiting.shift();
    if (!next) {
      return ok(null);
    }

    const attempt = next.attemptsMade + 1;
    try {
      await handler({ ...next, attemptsMade: attempt });
      const done: BullJob<TPayload> = { ...next, attemptsMade: attempt, status: 'completed' };
      this.completed.push(done);
      return ok(done);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (attempt < next.maxAttempts) {
        const retried: BullJob<TPayload> = {
          ...next,
          attemptsMade: attempt,
          status: 'waiting',
          errorMessage,
        };
        this.waiting.push(retried);
        return ok(retried);
      }
      const dead: BullJob<TPayload> = {
        ...next,
        attemptsMade: attempt,
        status: 'failed',
        errorMessage,
      };
      this.failed.push(dead);
      return err(mapNestError(error, `Queue "${this.name}" job "${next.name}" failed`, 'nestjs-queues'));
    }
  }

  public async getCounts(): Promise<{
    readonly waiting: number;
    readonly completed: number;
    readonly failed: number;
  }> {
    return {
      waiting: this.waiting.length,
      completed: this.completed.length,
      failed: this.failed.length,
    };
  }
}

/**
 * Configuration options for {@link NestQueuesModule}.
 */
export interface NestQueuesRootOptions {
  readonly connectionUrl: string;
  readonly prefix?: string;
}

const queuesBuilder = new ConfigurableModuleBuilder<NestQueuesRootOptions>('queues');

/**
 * Dynamic NestJS BullMQ module modeled after `@nestjs/bullmq`'s `BullModule`.
 */
export class NestQueuesModule {
  public static forRoot(options: NestQueuesRootOptions): NestDynamicModule {
    return queuesBuilder.buildDynamicModule(NestQueuesModule, options);
  }

  public static registerQueue<TPayload = unknown>(
    name: string,
    queue?: BullQueueLike<TPayload>,
  ): NestDynamicModule {
    const token = getQueueToken(name);
    const instance = queue ?? new InMemoryBullQueue<TPayload>(name);
    return {
      module: NestQueuesModule,
      providers: [{ provide: token, useValue: instance }],
      exports: [token],
    };
  }
}
