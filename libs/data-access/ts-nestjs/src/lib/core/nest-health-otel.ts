import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import type { ErrorCode } from '@mono-magic/utils-ts-core';

/**
 * Individual health indicator result compatible with `@nestjs/terminus`.
 */
export interface HealthIndicatorResult {
  readonly name: string;
  readonly status: 'up' | 'down';
  readonly latencyMs: number;
  readonly details?: Readonly<Record<string, unknown>>;
}

/**
 * Aggregated health check report returned by {@link HealthCheckService.check}.
 */
export interface HealthCheckReport {
  readonly status: 'ok' | 'error';
  readonly checkedAt: string;
  readonly indicators: ReadonlyArray<HealthIndicatorResult>;
}

/**
 * Asynchronous health probe function.
 */
export type HealthProbe = () => Promise<{
  readonly healthy: boolean;
  readonly details?: Readonly<Record<string, unknown>>;
}>;

/**
 * Aggregates subsystem readiness and liveness probes (DB, Redis, Queues, Brokers).
 */
export class HealthCheckService {
  private readonly probes = new Map<string, HealthProbe>();

  /** Registers a named health probe. */
  public register(name: string, probe: HealthProbe): this {
    this.probes.set(name, probe);
    return this;
  }

  /** Executes all registered probes and returns an aggregated {@link HealthCheckReport}. */
  public async check(): Promise<HealthCheckReport> {
    const indicators: HealthIndicatorResult[] = [];
    for (const [name, probe] of this.probes.entries()) {
      const started = Date.now();
      try {
        const res = await probe();
        indicators.push({
          name,
          status: res.healthy ? 'up' : 'down',
          latencyMs: Date.now() - started,
          details: res.details,
        });
      } catch (error) {
        indicators.push({
          name,
          status: 'down',
          latencyMs: Date.now() - started,
          details: { error: error instanceof Error ? error.message : String(error) },
        });
      }
    }
    const allUp = indicators.every((item) => item.status === 'up');
    return {
      status: allUp ? 'ok' : 'error',
      checkedAt: new Date().toISOString(),
      indicators,
    };
  }
}

/**
 * Recorded OpenTelemetry-style trace span.
 */
export interface RecordedSpan {
  readonly name: string;
  readonly attributes: Readonly<Record<string, string | number | boolean>>;
  readonly durationMs: number;
  readonly status: 'ok' | 'error';
  readonly errorMessage?: string;
}

/**
 * Minimal OpenTelemetry tracer abstraction for instrumenting NestJS providers.
 */
export interface TelemetryTracer {
  withSpan<T>(
    name: string,
    attributes: Readonly<Record<string, string | number | boolean>>,
    fn: () => Promise<T>,
  ): Promise<T>;
}

/**
 * In-memory {@link TelemetryTracer} for local development and unit testing.
 */
export class InMemoryTelemetryTracer implements TelemetryTracer {
  private readonly recorded: RecordedSpan[] = [];

  public getSpans(): ReadonlyArray<RecordedSpan> {
    return [...this.recorded];
  }

  public async withSpan<T>(
    name: string,
    attributes: Readonly<Record<string, string | number | boolean>>,
    fn: () => Promise<T>,
  ): Promise<T> {
    const started = Date.now();
    try {
      const result = await fn();
      this.recorded.push({
        name,
        attributes,
        durationMs: Date.now() - started,
        status: 'ok',
      });
      return result;
    } catch (error) {
      this.recorded.push({
        name,
        attributes,
        durationMs: Date.now() - started,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}

/**
 * Translates an unknown NestJS/ORM/transport error into a canonical {@link DataAccessError}.
 */
export function mapNestError(
  error: unknown,
  context: string,
  provider = 'nestjs',
): DataAccessError {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();

  let code: ErrorCode = 'INTERNAL';
  let retryable = false;

  if (lower.includes('timeout') || lower.includes('etimedout')) {
    code = 'TIMEOUT';
    retryable = true;
  } else if (lower.includes('econnrefused') || lower.includes('unavailable')) {
    code = 'UNAVAILABLE';
    retryable = true;
  } else if (lower.includes('unauthorized') || lower.includes('jwt') || lower.includes('token')) {
    code = 'UNAUTHORIZED';
  } else if (lower.includes('forbidden') || lower.includes('permission')) {
    code = 'FORBIDDEN';
  } else if (lower.includes('unique') || lower.includes('duplicate') || lower.includes('conflict')) {
    code = 'CONFLICT';
  } else if (lower.includes('not found') || lower.includes('p2025')) {
    code = 'NOT_FOUND';
  } else if (lower.includes('invalid') || lower.includes('validation')) {
    code = 'VALIDATION';
  }

  return {
    code,
    message: `${context}: ${rawMessage}`,
    retryable,
    details: { provider },
    cause: error,
  };
}
