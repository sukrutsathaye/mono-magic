import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';

import { createScalarReferenceHtml } from '@mono-magic/data-access-ts-nestjs/swagger';

import type { GatewayContext } from './gateway-modules.js';

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {};
  }
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Request body must be a JSON object.');
  }
  return parsed as Record<string, unknown>;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function sendHtml(res: ServerResponse, status: number, html: string): void {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
}

/**
 * Creates a Node.js HTTP server exposing unified REST, GraphQL, OpenAPI/Scalar,
 * and WebSocket/Realtime BFF endpoints backed by {@link GatewayContext}.
 */
export function createGatewayServer(ctx: GatewayContext): Server {
  const scalarHtml = createScalarReferenceHtml('/openapi.json', ctx.openApiDocument.info.title);

  return createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const url = new URL(req.url ?? '/', 'http://localhost');
    const pathname = url.pathname;

    await ctx.tracer.withSpan(
      `${method} ${pathname}`,
      { 'http.method': method, 'http.target': pathname },
      async () => {
        try {
          if (method === 'GET' && pathname === '/health/live') {
            sendJson(res, 200, { status: 'ok', service: ctx.serviceName });
            return;
          }

          if (method === 'GET' && pathname === '/health/ready') {
            const report = await ctx.health.check();
            sendJson(res, report.status === 'ok' ? 200 : 503, report);
            return;
          }

          if (method === 'GET' && pathname === '/openapi.json') {
            sendJson(res, 200, ctx.openApiDocument);
            return;
          }

          if (method === 'GET' && pathname === '/docs/scalar') {
            sendHtml(res, 200, scalarHtml);
            return;
          }

          if (method === 'POST' && pathname === '/api/v1/auth/signup') {
            const body = await readJsonBody(req);
            const email = typeof body['email'] === 'string' ? body['email'] : '';
            const password = typeof body['password'] === 'string' ? body['password'] : '';
            const displayName =
              typeof body['displayName'] === 'string' ? body['displayName'] : undefined;
            const result = await ctx.authProvider.signUpWithEmail({ email, password, displayName });
            if (!result.ok) {
              sendJson(res, 400, { error: result.error });
              return;
            }
            sendJson(res, 201, result.value);
            return;
          }

          if (method === 'POST' && pathname === '/api/v1/auth/signin') {
            const body = await readJsonBody(req);
            const email = typeof body['email'] === 'string' ? body['email'] : '';
            const password = typeof body['password'] === 'string' ? body['password'] : '';
            const result = await ctx.authProvider.signInWithEmail({ email, password });
            if (!result.ok) {
              sendJson(res, 401, { error: result.error });
              return;
            }
            sendJson(res, 200, result.value);
            return;
          }

          if (method === 'GET' && pathname === '/api/v1/auth/me') {
            const guardRequest: {
              headers: Record<string, string | undefined>;
              user?: unknown;
            } = {
              headers: {
                authorization:
                  typeof req.headers.authorization === 'string'
                    ? req.headers.authorization
                    : undefined,
              },
            };
            const allowed = await ctx.authGuard.canActivate({
              switchToHttp: () => ({
                getRequest: <T,>() => guardRequest as T,
              }),
            });
            if (!allowed) {
              sendJson(res, 401, {
                error: { code: 'UNAUTHORIZED', message: 'Invalid Bearer token.' },
              });
              return;
            }
            sendJson(res, 200, { user: guardRequest.user });
            return;
          }

          if (method === 'POST' && pathname === '/graphql') {
            const body = await readJsonBody(req);
            const operationType =
              body['type'] === 'Mutation' ? 'Mutation' : 'Query';
            const operation = typeof body['operation'] === 'string' ? body['operation'] : '';
            const variables =
              typeof body['variables'] === 'object' && body['variables'] !== null
                ? (body['variables'] as Record<string, unknown>)
                : {};
            const resolver =
              ctx.graphqlResolvers.get(operationType, operation) ??
              ctx.graphqlResolvers.get('Mutation', operation);
            if (!resolver) {
              sendJson(res, 400, {
                errors: [{ message: `Unknown GraphQL operation '${operation}'.` }],
              });
              return;
            }
            const data = await resolver.resolve(variables);
            sendJson(res, 200, { data: { [operation]: data } });
            return;
          }

          if (method === 'POST' && pathname === '/api/v1/ws/publish') {
            const body = await readJsonBody(req);
            const channel = typeof body['channel'] === 'string' ? body['channel'] : 'global';
            const event = typeof body['event'] === 'string' ? body['event'] : 'message';
            const result = await ctx.wsGateway.publish(channel, event, body['payload'] ?? {});
            if (!result.ok) {
              sendJson(res, 500, { error: result.error });
              return;
            }
            sendJson(res, 202, { status: 'published', channel, event });
            return;
          }

          if (method === 'GET' && pathname.startsWith('/api/v1/ws/presence/')) {
            const channel = decodeURIComponent(pathname.slice('/api/v1/ws/presence/'.length));
            const result = await ctx.wsGateway.presence(channel);
            if (!result.ok) {
              sendJson(res, 500, { error: result.error });
              return;
            }
            sendJson(res, 200, { channel, members: result.value });
            return;
          }

          if (method === 'POST' && pathname === '/api/v1/telemetry/forward') {
            const body = await readJsonBody(req);
            const response = await ctx.telemetryClient.send('telemetry.ingest', body);
            if (!response.ok) {
              sendJson(res, 502, { error: response.error });
              return;
            }
            sendJson(res, 202, response.value);
            return;
          }

          sendJson(res, 404, {
            error: { code: 'NOT_FOUND', message: `Route ${method} ${pathname} not found.` },
          });
        } catch (err) {
          sendJson(res, 400, {
            error: {
              code: 'VALIDATION',
              message: err instanceof Error ? err.message : 'Bad request',
            },
          });
        }
      },
    );
  });
}
