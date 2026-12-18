import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { bootstrapApiGateway, createGatewayServer, type GatewayContext } from '../index.js';

describe('api-gateway BFF', () => {
  let ctx: GatewayContext;
  let baseUrl: string;
  let closeServer: () => Promise<void>;

  beforeAll(async () => {
    ctx = bootstrapApiGateway({
      serviceName: 'api-gateway-test',
      jwtSecret: 'test-gateway-secret',
    });
    const server = createGatewayServer(ctx);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
    closeServer = () =>
      new Promise<void>((resolve, reject) => {
        server.close((err?: Error) => (err ? reject(err) : resolve()));
      });
  });

  afterAll(async () => {
    await closeServer();
  });

  it('exposes health, OpenAPI 3.1 document, and Scalar HTML reference', async () => {
    const live = await fetch(`${baseUrl}/health/live`);
    expect(live.status).toBe(200);
    expect(await live.json()).toEqual({ status: 'ok', service: 'api-gateway-test' });

    const ready = await fetch(`${baseUrl}/health/ready`);
    expect(ready.status).toBe(200);
    const readyBody = (await ready.json()) as { status: string };
    expect(readyBody.status).toBe('ok');

    const openapi = await fetch(`${baseUrl}/openapi.json`);
    expect(openapi.status).toBe(200);
    const spec = (await openapi.json()) as { info: { title: string } };
    expect(spec.info.title).toContain('Mono-Magic API Gateway');

    const scalar = await fetch(`${baseUrl}/docs/scalar`);
    expect(scalar.status).toBe(200);
    expect(await scalar.text()).toContain('api-reference');
  });

  it('handles JWT signup, signin, and protected /me route via NestJwtAuthGuard', async () => {
    const unauth = await fetch(`${baseUrl}/api/v1/auth/me`);
    expect(unauth.status).toBe(401);

    const signup = await fetch(`${baseUrl}/api/v1/auth/signup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'ada@mono-magic.dev',
        password: 'password123',
        displayName: 'Ada Lovelace',
      }),
    });
    expect(signup.status).toBe(201);
    const session = (await signup.json()) as { accessToken: string };
    expect(session.accessToken).toBeTruthy();

    const me = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { authorization: `Bearer ${session.accessToken}` },
    });
    expect(me.status).toBe(200);
    const meBody = (await me.json()) as { user: { email: string } };
    expect(meBody.user.email).toBe('ada@mono-magic.dev');

    const badSignin = await fetch(`${baseUrl}/api/v1/auth/signin`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'ada@mono-magic.dev', password: 'wrong' }),
    });
    expect(badSignin.status).toBe(401);
  });

  it('executes GraphQL queries/mutations, WebSocket publish/presence, and telemetry forwarding', async () => {
    const received: unknown[] = [];
    const sub = await ctx.wsGateway.subscribe('room-1', (env: { payload: unknown }) => {
      received.push(env.payload);
    });
    expect(sub.ok).toBe(true);

    const gqlQuery = await fetch(`${baseUrl}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ operation: 'gatewayInfo' }),
    });
    expect(gqlQuery.status).toBe(200);
    const gqlData = (await gqlQuery.json()) as { data: { gatewayInfo: { service: string } } };
    expect(gqlData.data.gatewayInfo.service).toBe('api-gateway-test');

    const gqlMut = await fetch(`${baseUrl}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        operation: 'broadcastMessage',
        variables: { channel: 'room-1', event: 'chat', payload: { text: 'hello' } },
      }),
    });
    expect(gqlMut.status).toBe(200);
    expect(received).toHaveLength(1);

    const gqlUnknown = await fetch(`${baseUrl}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ operation: 'nonExistent' }),
    });
    expect(gqlUnknown.status).toBe(400);

    const wsPub = await fetch(`${baseUrl}/api/v1/ws/publish`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ channel: 'room-1', event: 'ping', payload: { ok: true } }),
    });
    expect(wsPub.status).toBe(202);
    expect(received).toHaveLength(2);

    const presence = await fetch(`${baseUrl}/api/v1/ws/presence/room-1`);
    expect(presence.status).toBe(200);

    const fwd = await fetch(`${baseUrl}/api/v1/telemetry/forward`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room_id: 'room-1', metric: 'rtt_ms', value: 18 }),
    });
    expect(fwd.status).toBe(202);
    const fwdBody = (await fwd.json()) as { accepted: boolean };
    expect(fwdBody.accepted).toBe(true);

    const missing = await fetch(`${baseUrl}/unknown-route`);
    expect(missing.status).toBe(404);
    expect(ctx.tracer.getSpans().length).toBeGreaterThan(5);
  });
});
