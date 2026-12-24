import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

/** Roles the API grants; `admin` is assigned by seed or promotion only. */
export type AppRole = 'student' | 'teacher' | 'admin';

/** Minimal slice of the Supabase auth client the app uses (injectable for tests). */
export type AuthClient = Pick<SupabaseClient['auth'], 'getSession' | 'onAuthStateChange' | 'signInWithPassword' | 'signUp' | 'signOut'>;

/** Supabase auth client used by {@link AuthService}. */
export const AUTH_CLIENT = new InjectionToken<AuthClient>('AUTH_CLIENT', {
  providedIn: 'root',
  factory: () =>
    createClient(environment.supabaseUrl, environment.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'reflective-learning-auth' },
    }).auth,
});

/** Result of a sign-up that needs the user's attention: a failure, or a follow-up notice. */
export interface SignUpOutcome {
  /** `error` shows a failure; `notice` is a neutral follow-up such as "confirm your email". */
  readonly kind: 'error' | 'notice';
  /** Text shown to the user. */
  readonly message: string;
}

/** Reads the trusted role from `app_metadata` (users cannot edit it); defaults to `student`. */
export function roleOf(session: Session | null): AppRole {
  const role = session?.user.app_metadata?.['role'];
  return role === 'teacher' || role === 'admin' ? role : 'student';
}

/** Display name from `user_metadata`, falling back to the email address. */
export function displayNameOf(session: Session | null): string {
  const meta = session?.user.user_metadata ?? {};
  const name = meta['display_name'] ?? meta['full_name'];
  return typeof name === 'string' && name.length > 0 ? name : (session?.user.email ?? '');
}

/**
 * Supabase email/password authentication as signals.
 *
 * Sign-up sends the chosen role as `requested_role`; a database trigger copies
 * `student` or `teacher` into `app_metadata.role`, which the API trusts.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly client = inject(AUTH_CLIENT);
  private readonly document = inject(DOCUMENT);
  private readonly sessionState = signal<Session | null>(null);

  /** Current session, or `null` when signed out. */
  readonly session = this.sessionState.asReadonly();
  /** True while a session exists. */
  readonly signedIn = computed(() => this.sessionState() !== null);
  /** Role of the signed-in user. */
  readonly role = computed(() => roleOf(this.sessionState()));
  /** True for teachers and admins. */
  readonly canCurate = computed(() => this.role() !== 'student');
  /** Name shown in the navbar. */
  readonly userName = computed(() => displayNameOf(this.sessionState()));
  /** Resolves once the stored session has been restored. */
  readonly ready: Promise<void>;

  constructor() {
    this.ready = this.client.getSession().then(({ data }) => this.sessionState.set(data.session));
    this.client.onAuthStateChange((_event, session) => this.sessionState.set(session));
  }

  /** Bearer token for API calls. */
  accessToken(): string | undefined {
    return this.sessionState()?.access_token;
  }

  /** Signs in; resolves to an error message on failure. */
  async signIn(email: string, password: string): Promise<string | undefined> {
    const { data, error } = await this.client.signInWithPassword({ email, password });
    if (error) {
      return error.message;
    }
    this.sessionState.set(data.session);
    return undefined;
  }

  /**
   * Creates an account with the requested role.
   *
   * The confirmation email links back to this app (`document.baseURI`, which includes the
   * deploy base path), so it works locally and on GitHub Pages alike.
   *
   * @returns `undefined` when signed in, otherwise an error or a "confirm your email" notice.
   */
  async signUp(
    email: string,
    password: string,
    role: 'student' | 'teacher',
    displayName?: string,
  ): Promise<SignUpOutcome | undefined> {
    const { data, error } = await this.client.signUp({
      email,
      password,
      options: {
        emailRedirectTo: this.document.baseURI,
        data: { requested_role: role, ...(displayName ? { display_name: displayName } : {}) },
      },
    });
    if (error) {
      return { kind: 'error', message: error.message };
    }
    if (!data.session) {
      return { kind: 'notice', message: 'Check your inbox to confirm the account, then sign in.' };
    }
    this.sessionState.set(data.session);
    return undefined;
  }

  /** Signs out locally and on the server. */
  async signOut(): Promise<void> {
    await this.client.signOut();
    this.sessionState.set(null);
  }
}
