import type { IAuthProvider, UserClaims } from '@mono-magic/data-access-ts-interfaces';
import {
  ConfigurableModuleBuilder,
  type NestAsyncModuleOptions,
  type NestDynamicModule,
} from '../core/nest-di.types.js';
import { NestAuthProvider, type NestAuthOptions } from './nest-auth.provider.js';

/**
 * Injection tokens for {@link NestAuthModule}.
 */
export const NEST_AUTH_PROVIDER = Symbol.for('mono-magic:nestjs:auth-provider');
export const NEST_JWT_GUARD = Symbol.for('mono-magic:nestjs:jwt-guard');

/**
 * Minimal HTTP request shape compatible with Express/Fastify in NestJS.
 */
export interface NestHttpRequestLike {
  readonly headers: Readonly<Record<string, string | undefined>>;
  user?: UserClaims;
}

/**
 * Minimal NestJS `ExecutionContext` abstraction for guards.
 */
export interface NestExecutionContextLike {
  switchToHttp(): {
    getRequest<T = NestHttpRequestLike>(): T;
  };
}

/**
 * Structural NestJS `CanActivate` guard contract.
 */
export interface NestCanActivate {
  canActivate(context: NestExecutionContextLike): Promise<boolean>;
}

/**
 * Passport-style strategy interface for pluggable auth flows (`jwt`, `oidc`, `oauth`).
 */
export interface PassportStrategyLike {
  readonly name: string;
  validate(tokenOrPayload: string): Promise<UserClaims | null>;
}

/**
 * Registry of named Passport strategies (e.g., `'jwt'`, `'oidc'`).
 */
export class PassportStrategyRegistry {
  private readonly strategies = new Map<string, PassportStrategyLike>();

  public register(strategy: PassportStrategyLike): this {
    this.strategies.set(strategy.name, strategy);
    return this;
  }

  public get(name: string): PassportStrategyLike | undefined {
    return this.strategies.get(name);
  }

  public listNames(): ReadonlyArray<string> {
    return Array.from(this.strategies.keys());
  }
}

/**
 * NestJS JWT/OIDC bearer-token guard verifying requests via {@link IAuthProvider}
 * and optionally enforcing required RBAC roles.
 */
export class NestJwtAuthGuard implements NestCanActivate {
  private readonly authProvider: IAuthProvider;
  private readonly requiredRoles: ReadonlyArray<string>;

  public constructor(
    authProvider: IAuthProvider,
    requiredRoles: ReadonlyArray<string> = [],
  ) {
    this.authProvider = authProvider;
    this.requiredRoles = requiredRoles;
  }

  public async canActivate(context: NestExecutionContextLike): Promise<boolean> {
    const req = context.switchToHttp().getRequest<NestHttpRequestLike>();
    const authHeader = req.headers['authorization'] ?? req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return false;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return false;
    }

    const verified = await this.authProvider.verifyToken(token);
    if (!verified.ok) {
      return false;
    }

    const claims = verified.value;
    if (
      this.requiredRoles.length > 0 &&
      !this.requiredRoles.every((role) => claims.roles.includes(role))
    ) {
      return false;
    }

    req.user = claims;
    return true;
  }
}

const authModuleBuilder = new ConfigurableModuleBuilder<NestAuthOptions>('auth');

/**
 * Dynamic NestJS Auth module providing {@link NestAuthProvider} and {@link NestJwtAuthGuard}.
 */
export class NestAuthModule {
  public static forRoot(options: NestAuthOptions): NestDynamicModule {
    const provider = new NestAuthProvider(options);
    const guard = new NestJwtAuthGuard(provider);
    return authModuleBuilder.buildDynamicModule(
      NestAuthModule,
      options,
      [
        { provide: NEST_AUTH_PROVIDER, useValue: provider },
        { provide: NEST_JWT_GUARD, useValue: guard },
      ],
      [NEST_AUTH_PROVIDER, NEST_JWT_GUARD],
    );
  }

  public static forRootAsync(options: NestAsyncModuleOptions<NestAuthOptions>): NestDynamicModule {
    const optsToken = authModuleBuilder.getOptionsToken();
    return authModuleBuilder.buildAsyncDynamicModule(
      NestAuthModule,
      options,
      [
        {
          provide: NEST_AUTH_PROVIDER,
          inject: [optsToken],
          useFactory: (resolved) => new NestAuthProvider(resolved as NestAuthOptions),
        },
        {
          provide: NEST_JWT_GUARD,
          inject: [NEST_AUTH_PROVIDER],
          useFactory: (auth) => new NestJwtAuthGuard(auth as IAuthProvider),
        },
      ],
      [NEST_AUTH_PROVIDER, NEST_JWT_GUARD],
    );
  }
}
