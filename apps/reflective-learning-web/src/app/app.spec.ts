import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { Session } from '@supabase/supabase-js';
import { ReadableStream, TextDecoderStream } from 'node:stream/web';
import { App } from './app';
import { appRoutes } from './app.routes';
import { AUTH_CLIENT, AuthService, displayNameOf, roleOf, type AuthClient } from './core/auth.service';
import { authGuard, curatorGuard, guestGuard } from './core/guards';
import { SseParser, fetchEventSource } from './core/fetch-event-source';

function session(appRole?: string, meta: Record<string, unknown> = {}): Session {
  return {
    access_token: 'token-1',
    user: { email: 'student@reflective.local', app_metadata: appRole ? { role: appRole } : {}, user_metadata: meta },
  } as unknown as Session;
}

function fakeClient(initial: Session | null = null) {
  let listener: ((event: string, s: Session | null) => void) | undefined;
  const client = {
    getSession: vi.fn(async () => ({ data: { session: initial }, error: null })),
    onAuthStateChange: vi.fn((cb: (event: string, s: Session | null) => void) => {
      listener = cb;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    }),
    signInWithPassword: vi.fn(async ({ password }: { password: string }) =>
      password === 'good'
        ? { data: { session: session('teacher') }, error: null }
        : { data: { session: null }, error: { message: 'Invalid login credentials' } },
    ),
    signUp: vi.fn(async ({ email }: { email: string }) =>
      email.startsWith('confirm')
        ? { data: { session: null }, error: null }
        : email.startsWith('taken')
          ? { data: { session: null }, error: { message: 'User already registered' } }
          : { data: { session: session('student') }, error: null },
    ),
    signOut: vi.fn(async () => ({ error: null })),
  };
  return { client, emit: (s: Session | null) => listener?.('SIGNED_IN', s) };
}

function setup(initial: Session | null = null) {
  const fake = fakeClient(initial);
  TestBed.configureTestingModule({
    providers: [provideRouter(appRoutes), { provide: AUTH_CLIENT, useValue: fake.client as unknown as AuthClient }],
  });
  return { ...fake, auth: TestBed.inject(AuthService), router: TestBed.inject(Router) };
}

describe('session helpers', () => {
  it('trusts only app_metadata roles and prefers a display name', () => {
    expect(roleOf(null)).toBe('student');
    expect(roleOf(session('teacher'))).toBe('teacher');
    expect(roleOf(session('admin'))).toBe('admin');
    expect(roleOf(session('superuser'))).toBe('student');
    expect(displayNameOf(session(undefined, { display_name: 'Ada' }))).toBe('Ada');
    expect(displayNameOf(session(undefined, { full_name: 'Grace' }))).toBe('Grace');
    expect(displayNameOf(session())).toBe('student@reflective.local');
    expect(displayNameOf(null)).toBe('');
  });
});

describe('AuthService', () => {
  it('restores the session, signs in, signs up with a requested role and signs out', async () => {
    const { auth, client, emit } = setup();
    await auth.ready;
    expect(auth.signedIn()).toBe(false);
    expect(auth.accessToken()).toBeUndefined();

    expect(await auth.signIn('t@x', 'bad')).toBe('Invalid login credentials');
    expect(await auth.signIn('t@x', 'good')).toBeUndefined();
    expect(auth.role()).toBe('teacher');
    expect(auth.canCurate()).toBe(true);
    expect(auth.accessToken()).toBe('token-1');

    expect(await auth.signUp('new@x', 'pw', 'teacher', 'Ada')).toBeUndefined();
    expect(client.signUp).toHaveBeenCalledWith({
      email: 'new@x',
      password: 'pw',
      options: {
        emailRedirectTo: document.baseURI,
        data: { requested_role: 'teacher', display_name: 'Ada' },
      },
    });
    expect(await auth.signUp('confirm@x', 'pw', 'student')).toEqual({
      kind: 'notice',
      message: expect.stringContaining('confirm'),
    });
    expect(await auth.signUp('taken@x', 'pw', 'student')).toEqual({
      kind: 'error',
      message: 'User already registered',
    });

    await auth.signOut();
    expect(auth.signedIn()).toBe(false);
    emit(session('admin'));
    expect(auth.role()).toBe('admin');
  });
});

describe('guards', () => {
  const run = (guard: typeof authGuard, url = '/library') =>
    TestBed.runInInjectionContext(() => guard({} as never, { url } as never));

  it('redirects guests to login and students away from curation', async () => {
    const { router } = setup();
    expect(router.serializeUrl((await run(authGuard, '/topics/t/read')) as never)).toBe(
      '/login?returnUrl=%2Ftopics%2Ft%2Fread',
    );
    expect(router.serializeUrl((await run(curatorGuard)) as never)).toBe('/login');
    expect(await run(guestGuard)).toBe(true);
  });

  it('lets students read but not curate, and teachers curate', async () => {
    const student = setup(session('student'));
    expect(await run(authGuard)).toBe(true);
    expect(student.router.serializeUrl((await run(curatorGuard)) as never)).toBe('/library');
    expect(student.router.serializeUrl((await run(guestGuard)) as never)).toBe('/library');

    TestBed.resetTestingModule();
    setup(session('teacher'));
    expect(await run(curatorGuard)).toBe(true);
  });
});

// jsdom lacks the web streams the SSE source reads with; Node provides them.
Object.assign(globalThis, { ReadableStream, TextDecoderStream });

const streamResponse = (status: number, body: ReadableStream<Uint8Array> | null = null) =>
  ({ ok: status >= 200 && status < 300, status, body }) as unknown as Response;

describe('SSE', () => {
  it('parses data events across chunks and ignores comments', () => {
    const parser = new SseParser();
    expect(parser.push(': keep-alive\n\ndata: {"a":')).toEqual([]);
    expect(parser.push('1}\r\n\r\nevent: x\ndata: one\ndata: two\n\n')).toEqual(['{"a":1}', 'one\ntwo']);
  });

  it('streams events with auth headers and reports failures until closed', async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"status":"ready"}\n\n'));
        controller.close();
      },
    });
    const fetchFn = vi.fn(async () => streamResponse(200, body));
    const source = fetchEventSource('http://api/events', { Authorization: 'Bearer t' }, fetchFn);
    const messages: string[] = [];
    source.onmessage = (event) => messages.push(event.data);
    await vi.waitFor(() => expect(messages).toEqual(['{"status":"ready"}']));
    expect(fetchFn).toHaveBeenCalledWith(
      'http://api/events',
      expect.objectContaining({ headers: { Authorization: 'Bearer t', Accept: 'text/event-stream' } }),
    );

    const failing = fetchEventSource('http://api/events', {}, async () => streamResponse(401));
    const errors: unknown[] = [];
    failing.onerror = (error) => errors.push(error);
    await vi.waitFor(() => expect(errors).toHaveLength(1));

    const closed = fetchEventSource('http://api/events', {}, async (_url, init) => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      init?.signal?.throwIfAborted();
      return streamResponse(500);
    });
    const closedErrors: unknown[] = [];
    closed.onerror = (error) => closedErrors.push(error);
    closed.close();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(closedErrors).toEqual([]);
  });
});

describe('App', () => {
  it('renders the router outlet', async () => {
    setup();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});
