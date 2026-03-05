import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

import { authRoutes } from './routes/auth.js';
import { instancesRoutes } from './routes/instances.js';
import { agentsRoutes } from './routes/agents.js';
import { artifactsRoutes } from './routes/artifacts.js';
import { websocketHandler } from './services/websocket.js';

const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
  },
});

// Plugins
await app.register(cors, {
  origin: process.env.NODE_ENV === 'production' ? ['https://orbit.antigravity.dev'] : true,
  credentials: true,
});

await app.register(cookie);

await app.register(jwt, {
  secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
});

await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

await app.register(websocket);

// OpenAPI documentation
await app.register(swagger, {
  openapi: {
    info: {
      title: 'Orbit API',
      description: 'API for Orbit by Antigravity - Mobile-first AI agent orchestration',
      version: '0.1.0',
    },
    servers: [
      { url: 'http://localhost:4000', description: 'Development' },
      { url: 'https://api.orbit.antigravity.dev', description: 'Production' },
    ],
    tags: [
      { name: 'auth', description: 'Authentication endpoints' },
      { name: 'instances', description: 'Container instance management' },
      { name: 'agents', description: 'AI agent orchestration' },
      { name: 'artifacts', description: 'Agent-generated artifacts' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
});

await app.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true,
  },
});

// Decorators
app.decorate('prisma', prisma);
app.decorate('redis', redis);

// Health checks
app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

app.get('/health/ready', async (_, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping();
    return { status: 'ready', db: 'ok', redis: 'ok' };
  } catch (err) {
    app.log.error({ err }, 'Readiness check failed');
    return reply.status(503).send({ status: 'not ready', error: String(err) });
  }
});

app.get('/health/live', async () => {
  return { status: 'live' };
});

// API Routes
app.register(authRoutes, { prefix: '/api/auth' });
app.register(instancesRoutes, { prefix: '/api/instances' });
app.register(agentsRoutes, { prefix: '/api/agents' });
app.register(artifactsRoutes, { prefix: '/api/artifacts' });

// WebSocket
app.register(async function (fastify) {
  fastify.get('/ws', { websocket: true }, websocketHandler);
});

// Graceful shutdown
const shutdown = async () => {
  app.log.info('Shutting down...');
  await prisma.$disconnect();
  redis.disconnect();
  await app.close();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
const port = parseInt(process.env.API_PORT ?? '4000', 10);
const host = process.env.API_HOST ?? '0.0.0.0';

try {
  await app.listen({ port, host });
  app.log.info(`Server running at http://${host}:${port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

// Type augmentation for decorators
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
    redis: Redis;
  }
}
