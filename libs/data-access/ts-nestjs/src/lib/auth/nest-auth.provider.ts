import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  BaseSocialAuthProvider,
  type AuthSession,
  type DataAccessError,
  type OAuthProvider,
  type SignInWithEmailInput,
  type SignUpWithEmailInput,
  type UserClaims,
} from '@mono-magic/data-access-ts-interfaces';
import { err, ok, type Result } from '@mono-magic/utils-ts-core';

/**
 * Configuration options for {@link NestAuthProvider} and {@link NestAuthModule}.
 */
export interface NestAuthOptions {
  /** Shared HMAC-SHA256 secret used to sign and verify JWT access tokens. */
  readonly jwtSecret: string;
  /** Optional JWT issuer claim (`iss`). */
  readonly issuer?: string;
  /** Access token lifetime in seconds (defaults to `3600`). */
  readonly accessTokenTtlSeconds?: number;
}

interface StoredAccount {
  readonly user: UserClaims;
  readonly passwordSalt: string;
  readonly passwordHash: Buffer;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

/**
 * Signs an HS256 JWT token using Node's `node:crypto` HMAC-SHA256.
 */
export function signHs256Jwt(payload: Readonly<Record<string, unknown>>, secret: string): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const data = `${header}.${body}`;
  const sig = createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

/**
 * Verifies an HS256 JWT token signature and expiration (`exp`).
 */
export function verifyHs256Jwt(
  token: string,
  secret: string,
): Result<Record<string, unknown>, DataAccessError> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return err({
      code: 'UNAUTHORIZED',
      message: 'Malformed JWT token',
      retryable: false,
      details: { provider: 'nestjs-auth' },
    });
  }
  const [header, body, sig] = parts;
  const expectedSig = createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return err({
      code: 'UNAUTHORIZED',
      message: 'Invalid JWT signature',
      retryable: false,
      details: { provider: 'nestjs-auth' },
    });
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as Record<string, unknown>;
    const exp = typeof parsed['exp'] === 'number' ? parsed['exp'] : undefined;
    if (exp !== undefined && Math.floor(Date.now() / 1000) >= exp) {
      return err({
        code: 'UNAUTHORIZED',
        message: 'JWT token has expired',
        retryable: false,
        details: { provider: 'nestjs-auth' },
      });
    }
    return ok(parsed);
  } catch (error) {
    return err({
      code: 'UNAUTHORIZED',
      message: 'Failed to decode JWT payload',
      retryable: false,
      details: { provider: 'nestjs-auth' },
      cause: error,
    });
  }
}

/**
 * NestJS OIDC/JWT & Passport-compatible {@link BaseSocialAuthProvider} (`IAuthProvider`).
 */
export class NestAuthProvider extends BaseSocialAuthProvider {
  private readonly jwtSecret: string;
  private readonly issuer: string;
  private readonly accessTokenTtlSeconds: number;
  private readonly accounts = new Map<string, StoredAccount>();
  private readonly refreshTokens = new Map<string, UserClaims>();
  private readonly listeners = new Set<(session: AuthSession | null) => void>();
  private currentSession: AuthSession | null = null;

  public constructor(options: NestAuthOptions) {
    super();
    this.jwtSecret = options.jwtSecret;
    this.issuer = options.issuer ?? 'mono-magic-nestjs';
    this.accessTokenTtlSeconds = options.accessTokenTtlSeconds ?? 3600;
  }

  private derivePasswordHash(password: string, salt: string): Buffer {
    return scryptSync(password, salt, 64);
  }

  private verifyPassword(password: string, account: StoredAccount): boolean {
    const candidate = this.derivePasswordHash(password, account.passwordSalt);
    return (
      candidate.length === account.passwordHash.length &&
      timingSafeEqual(candidate, account.passwordHash)
    );
  }

  private emitSession(session: AuthSession | null): void {
    this.currentSession = session;
    for (const listener of this.listeners) {
      listener(session);
    }
  }

  private issueSession(user: UserClaims): AuthSession {
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAtEpochMs = (nowSec + this.accessTokenTtlSeconds) * 1000;
    const accessToken = signHs256Jwt(
      {
        sub: user.userId,
        email: user.email,
        displayName: user.displayName,
        roles: user.roles,
        iss: this.issuer,
        iat: nowSec,
        exp: nowSec + this.accessTokenTtlSeconds,
      },
      this.jwtSecret,
    );
    const refreshToken = `rt_${randomUUID()}`;
    this.refreshTokens.set(refreshToken, user);
    return {
      accessToken,
      refreshToken,
      expiresAtEpochMs,
      user,
    };
  }

  public async signUpWithEmail(
    input: SignUpWithEmailInput,
  ): Promise<Result<AuthSession, DataAccessError>> {
    const email = input.email.trim().toLowerCase();
    if (!email || !input.password) {
      return err({
        code: 'VALIDATION',
        message: 'Email and password are required',
        retryable: false,
      });
    }
    if (this.accounts.has(email)) {
      return err({
        code: 'CONFLICT',
        message: `Account already exists for "${email}"`,
        retryable: false,
      });
    }

    const user: UserClaims = {
      userId: `usr_${randomUUID()}`,
      email,
      displayName: input.displayName,
      roles: ['user'],
    };
    const passwordSalt = randomBytes(16).toString('hex');
    this.accounts.set(email, {
      user,
      passwordSalt,
      passwordHash: this.derivePasswordHash(input.password, passwordSalt),
    });
    const session = this.issueSession(user);
    this.emitSession(session);
    return ok(session);
  }

  public async signInWithEmail(
    input: SignInWithEmailInput,
  ): Promise<Result<AuthSession, DataAccessError>> {
    const email = input.email.trim().toLowerCase();
    const account = this.accounts.get(email);
    if (!account || !this.verifyPassword(input.password, account)) {
      return err({
        code: 'UNAUTHORIZED',
        message: 'Invalid email or password',
        retryable: false,
      });
    }
    const session = this.issueSession(account.user);
    this.emitSession(session);
    return ok(session);
  }

  public async signInWithOAuth(
    provider: OAuthProvider,
    options?: Readonly<Record<string, unknown>>,
  ): Promise<Result<AuthSession, DataAccessError>> {
    const emailHint =
      typeof options?.['loginHint'] === 'string'
        ? options['loginHint']
        : `${provider}-user@mono-magic.dev`;
    const user: UserClaims = {
      userId: `${provider}_${randomUUID()}`,
      email: emailHint,
      displayName: `${provider.toUpperCase()} User`,
      roles: ['user'],
    };
    const session = this.issueSession(user);
    this.emitSession(session);
    return ok(session);
  }

  public async signOut(): Promise<Result<void, DataAccessError>> {
    if (this.currentSession?.refreshToken) {
      this.refreshTokens.delete(this.currentSession.refreshToken);
    }
    this.emitSession(null);
    return ok(undefined);
  }

  public async getCurrentSession(): Promise<Result<AuthSession | null, DataAccessError>> {
    return ok(this.currentSession);
  }

  public async refreshToken(refreshToken?: string): Promise<Result<AuthSession, DataAccessError>> {
    const tokenToUse = refreshToken ?? this.currentSession?.refreshToken;
    if (!tokenToUse) {
      return err({
        code: 'UNAUTHORIZED',
        message: 'No refresh token available',
        retryable: false,
      });
    }
    const user = this.refreshTokens.get(tokenToUse);
    if (!user) {
      return err({
        code: 'UNAUTHORIZED',
        message: 'Invalid or revoked refresh token',
        retryable: false,
      });
    }
    this.refreshTokens.delete(tokenToUse);
    const session = this.issueSession(user);
    this.emitSession(session);
    return ok(session);
  }

  public async verifyToken(accessToken: string): Promise<Result<UserClaims, DataAccessError>> {
    const verified = verifyHs256Jwt(accessToken, this.jwtSecret);
    if (!verified.ok) {
      return verified;
    }
    const payload = verified.value;
    const userId = typeof payload['sub'] === 'string' ? payload['sub'] : '';
    const email = typeof payload['email'] === 'string' ? payload['email'] : undefined;
    const displayName =
      typeof payload['displayName'] === 'string' ? payload['displayName'] : undefined;
    const roles = Array.isArray(payload['roles'])
      ? payload['roles'].filter((r): r is string => typeof r === 'string')
      : [];

    if (!userId) {
      return err({
        code: 'UNAUTHORIZED',
        message: 'JWT token is missing subject (sub) claim',
        retryable: false,
      });
    }

    return ok({ userId, email, displayName, roles });
  }

  public onAuthStateChanged(listener: (session: AuthSession | null) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
