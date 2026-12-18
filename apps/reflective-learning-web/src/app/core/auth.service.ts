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

  /** Creates an account with the requested role; resolves to an error message on failure. */
  async signUp(
    email: string,
    password: string,
    role: 'student' | 'teacher',
    displayName?: string,
  ): Promise<string | undefined> {
    const { data, error } = await this.client.signUp({
      email,
      password,
      options: { data: { requested_role: role, ...(displayName ? { display_name: displayName } : {}) } },
    });
    if (error) {
      return error.message;
    }
    if (!data.session) {
      return 'Check your inbox to confirm the account, then sign in.';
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
