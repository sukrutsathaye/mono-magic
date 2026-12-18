/**
 * Injection token compatible with NestJS DI (`string | symbol | abstract constructor`).
 */
export type NestInjectionToken<T = unknown> =
  | string
  | symbol
  | (abstract new (...args: never[]) => T);

/**
 * NestJS `useValue` provider descriptor.
 */
export interface NestValueProvider<T = unknown> {
  readonly provide: NestInjectionToken<T>;
  readonly useValue: T;
}

/**
 * NestJS `useFactory` provider descriptor.
 */
export interface NestFactoryProvider<T = unknown> {
  readonly provide: NestInjectionToken<T>;
  readonly useFactory: (...args: ReadonlyArray<unknown>) => T | Promise<T>;
  readonly inject?: ReadonlyArray<NestInjectionToken>;
}

/**
 * NestJS `useClass` provider descriptor.
 */
export interface NestClassProvider<T = unknown> {
  readonly provide: NestInjectionToken<T>;
  readonly useClass: new (...args: never[]) => T;
}

/**
 * Union of NestJS provider descriptors.
 */
export type NestProvider<T = unknown> =
  | NestValueProvider<T>
  | NestFactoryProvider<T>
  | NestClassProvider<T>;

/**
 * Structural NestJS `DynamicModule` descriptor returned by `forRoot` / `forRootAsync`.
 */
export interface NestDynamicModule {
  readonly module: unknown;
  readonly global?: boolean;
  readonly imports?: ReadonlyArray<unknown>;
  readonly providers?: ReadonlyArray<NestProvider>;
  readonly exports?: ReadonlyArray<NestInjectionToken>;
}

/**
 * Async module configuration options matching NestJS `ConfigurableModuleAsyncOptions`.
 */
export interface NestAsyncModuleOptions<TOptions> {
  readonly global?: boolean;
  readonly imports?: ReadonlyArray<unknown>;
  readonly inject?: ReadonlyArray<NestInjectionToken>;
  readonly useFactory: (...args: ReadonlyArray<unknown>) => TOptions | Promise<TOptions>;
}

/**
 * Lightweight NestJS-idiomatic `ConfigurableModuleBuilder` helper producing
 * `forRoot` and `forRootAsync` dynamic module definitions with a typed options token.
 */
export class ConfigurableModuleBuilder<TOptions> {
  private readonly optionsToken: symbol;
  private isGlobal = false;

  public constructor(tokenDescription: string) {
    this.optionsToken = Symbol.for(`mono-magic:nestjs:${tokenDescription}`);
  }

  /** Marks modules produced by this builder as global (`global: true`). */
  public setGlobal(global = true): this {
    this.isGlobal = global;
    return this;
  }

  /** Returns the DI token under which module options are registered. */
  public getOptionsToken(): symbol {
    return this.optionsToken;
  }

  /** Creates a synchronous `DynamicModule` registering `options` and additional providers. */
  public buildDynamicModule(
    moduleClass: unknown,
    options: TOptions,
    extraProviders: ReadonlyArray<NestProvider> = [],
    exports: ReadonlyArray<NestInjectionToken> = [],
  ): NestDynamicModule {
    return {
      module: moduleClass,
      global: this.isGlobal,
      providers: [{ provide: this.optionsToken, useValue: options }, ...extraProviders],
      exports: [this.optionsToken, ...exports],
    };
  }

  /** Creates an asynchronous `DynamicModule` resolving options via `useFactory`. */
  public buildAsyncDynamicModule(
    moduleClass: unknown,
    asyncOptions: NestAsyncModuleOptions<TOptions>,
    extraProviders: ReadonlyArray<NestProvider> = [],
    exports: ReadonlyArray<NestInjectionToken> = [],
  ): NestDynamicModule {
    return {
      module: moduleClass,
      global: asyncOptions.global ?? this.isGlobal,
      imports: asyncOptions.imports ?? [],
      providers: [
        {
          provide: this.optionsToken,
          useFactory: asyncOptions.useFactory,
          inject: asyncOptions.inject ?? [],
        },
        ...extraProviders,
      ],
      exports: [this.optionsToken, ...exports],
    };
  }
}
