import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';

describe('Auth Middleware', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = Fastify({ logger: false });

    await app.register(cookie);
    await app.register(jwt, { secret: 'test-secret' });

    // Protected route
    app.get('/protected', async (request, reply) => {
      try {
        const token = request.cookies.orbit_token;
        if (!token) {
          return reply.status(401).send({ error: 'Authentication required' });
        }

        const decoded = app.jwt.verify<{ userId: string }>(token);
        return { userId: decoded.userId };
      } catch {
        return reply.status(401).send({ error: 'Invalid token' });
      }
    });

    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should reject requests without token', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/protected',
    });

    expect(response.statusCode).toBe(401);
    const body = JSON.parse(response.body);
    expect(body.error).toBe('Authentication required');
  });

  it('should reject invalid tokens', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/protected',
      cookies: { orbit_token: 'invalid-token' },
    });

    expect(response.statusCode).toBe(401);
    const body = JSON.parse(response.body);
    expect(body.error).toBe('Invalid token');
  });

  it('should accept valid tokens', async () => {
    const token = app.jwt.sign({ userId: 'test-user-123' });

    const response = await app.inject({
      method: 'GET',
      url: '/protected',
      cookies: { orbit_token: token },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.userId).toBe('test-user-123');
  });
});
