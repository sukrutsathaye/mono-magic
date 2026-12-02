import { err, ok, type Result } from '@mono-magic/utils-ts-core';
import type { DataAccessError } from '@mono-magic/data-access-ts-interfaces';
import {
  ConfigurableModuleBuilder,
  type NestDynamicModule,
} from './nest-di.types.js';

/**
 * Injection token for {@link NestConfigService}.
 */
export const NEST_CONFIG_SERVICE = Symbol.for('mono-magic:nestjs:config-service');

/**
 * Configuration options for {@link NestConfigModule}.
 */
export interface NestConfigOptions {
  /** Key-value environment or static config source (defaults to `process.env`). */
  readonly source?: Readonly<Record<string, string | undefined>>;
  /** Optional default values used when a key is absent from `source`. */
  readonly defaults?: Readonly<Record<string, string>>;
  /** Optional list of keys that must be non-empty when validated. */
  readonly requiredKeys?: ReadonlyArray<string>;
}

/**
 * Typed configuration service modeled after `@nestjs/config`'s `ConfigService`.
 */
export class NestConfigService {
  private readonly values: Readonly<Record<string, string | undefined>>;
  private readonly defaults: Readonly<Record<string, string>>;

  public constructor(options?: NestConfigOptions) {
    this.values = options?.source ?? process.env;
    this.defaults = options?.defaults ?? {};
  }

  /** Returns the string value for `key`, falling back to `fallback` or configured default. */
  public get(key: string, fallback?: string): string | undefined {
    const raw = this.values[key];
    if (raw !== undefined && raw !== '') {
      return raw;
    }
    return fallback ?? this.defaults[key];
  }

  /** Returns the string value for `key`, or a `VALIDATION` error if missing/empty. */
  public getOrFail(key: string): Result<string, DataAccessError> {
    const value = this.get(key);
    if (value === undefined || !value.trim()) {
      return err({
        code: 'VALIDATION',
        message: `Missing required configuration key "${key}"`,
        retryable: false,
        details: { key },
      });
    }
    return ok(value);
  }

  /** Parses an integer configuration value, returning `fallback` when unset. */
  public getNumber(key: string, fallback?: number): Result<number, DataAccessError> {
    const raw = this.get(key);
    if (raw === undefined) {
      if (fallback !== undefined) {
        return ok(fallback);
      }
      return err({
        code: 'VALIDATION',
        message: `Missing numeric configuration key "${key}"`,
        retryable: false,
        details: { key },
      });
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return err({
        code: 'VALIDATION',
        message: `Configuration key "${key}" is not a valid number: "${raw}"`,
        retryable: false,
        details: { key, raw },
      });
    }
    return ok(parsed);
  }

  /** Parses a boolean configuration value (`'true'|'1'|'yes'` vs `'false'|'0'|'no'`). */
  public getBoolean(key: string, fallback = false): boolean {
    const raw = this.get(key);
    if (raw === undefined) {
      return fallback;
    }
    const normalized = raw.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }

  /** Validates that all `requiredKeys` are present and non-empty. */
  public validate(requiredKeys: ReadonlyArray<string>): Result<void, DataAccessError> {
    const missing = requiredKeys.filter((key) => {
      const value = this.get(key);
      return value === undefined || !value.trim();
    });
    if (missing.length > 0) {
      return err({
        code: 'VALIDATION',
        message: `Missing required configuration keys: ${missing.join(', ')}`,
        retryable: false,
        details: { missing },
      });
    }
    return ok(undefined);
  }
}

const configBuilder = new ConfigurableModuleBuilder<NestConfigOptions>('config').setGlobal(true);

/**
 * Dynamic NestJS module providing {@link NestConfigService}.
 */
export class NestConfigModule {
  public static forRoot(options: NestConfigOptions = {}): NestDynamicModule {
    const service = new NestConfigService(options);
    if (options.requiredKeys && options.requiredKeys.length > 0) {
      const check = service.validate(options.requiredKeys);
      if (!check.ok) {
        throw new Error(check.error.message);
      }
    }
    return configBuilder.buildDynamicModule(
      NestConfigModule,
      options,
      [{ provide: NEST_CONFIG_SERVICE, useValue: service }],
      [NEST_CONFIG_SERVICE],
    );
  }
}
