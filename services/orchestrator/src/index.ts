import Fastify from 'fastify';
import Redis from 'ioredis';
import { ContainerManager } from './containerManager.js';
import { AgentManager } from './agentManager.js';
import { HealthChecker } from './healthCheck.js';
import { z } from 'zod';

const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
const containerManager = new ContainerManager();
const agentManager = new AgentManager(containerManager, redis);
const healthChecker = new HealthChecker(containerManager, redis);

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
  },
});

// Schemas
const createContainerSchema = z.object({
  instanceId: z.string(),
  region: z.string().default('us-central1'),
});

const dispatchAgentSchema = z.object({
  agentId: z.string(),
  instanceId: z.string(),
  containerId: z.string(),
  prompt: z.string(),
  context: z.any().optional(),
  autoApprove: z.boolean().default(false),
});

const resumeAgentSchema = z.object({
  artifactId: z.string(),
  action: z.enum(['approve', 'reject']),
  feedback: z.string().optional(),
  containerId: z.string().optional(),
});

// Health endpoints
app.get('/health', async () => {
  const dockerHealth = await containerManager.checkHealth();
  return {
    status: 'ok',
    docker: dockerHealth,
    timestamp: new Date().toISOString(),
  };
});

app.get('/health/ready', async (_, reply) => {
  try {
    const dockerHealth = await containerManager.checkHealth();
    await redis.ping();

    if (!dockerHealth.connected) {
      return reply.status(503).send({ status: 'not ready', docker: 'disconnected' });
    }

    return { status: 'ready', docker: 'ok', redis: 'ok' };
  } catch (err) {
    app.log.error({ err }, 'Readiness check failed');
    return reply.status(503).send({ status: 'not ready', error: String(err) });
  }
});

app.get('/health/live', async () => {
  return { status: 'live' };
});

app.get('/stats', async () => {
  const stats = await healthChecker.getStats();
  return {
    ...stats,
    timestamp: new Date().toISOString(),
  };
});

// Container endpoints
app.post('/containers', async (request, reply) => {
  const body = createContainerSchema.parse(request.body);

  try {
    const container = await containerManager.createContainer(body.instanceId);

    // Publish status update
    await redis.publish(
      `instance:${body.instanceId}:status`,
      JSON.stringify({
        type: 'instance:status',
        payload: {
          instanceId: body.instanceId,
          status: 'RUNNING',
          containerId: container.id,
        },
      })
    );

    // Start health monitoring
    healthChecker.startMonitoring(body.instanceId, container.id);

    return { containerId: container.id };
  } catch (err) {
    app.log.error({ err }, 'Failed to create container');

    await redis.publish(
      `instance:${body.instanceId}:status`,
      JSON.stringify({
        type: 'instance:status',
        payload: {
          instanceId: body.instanceId,
          status: 'ERROR',
        },
      })
    );

    return reply.status(500).send({ error: 'Failed to create container' });
  }
});

app.delete('/containers/:containerId', async (request, reply) => {
  const { containerId } = request.params as { containerId: string };

  try {
    await containerManager.stopContainer(containerId);
    healthChecker.stopMonitoring(containerId);
    return { success: true };
  } catch (err) {
    app.log.error({ err, containerId }, 'Failed to stop container');
    return reply.status(500).send({ error: 'Failed to stop container' });
  }
});

app.get('/containers/:containerId/logs', async (request, reply) => {
  const { containerId } = request.params as { containerId: string };
  const { tail = '100' } = request.query as { tail?: string };

  try {
    const logs = await containerManager.getLogs(containerId, parseInt(tail));
    return { logs };
  } catch (err) {
    app.log.error({ err, containerId }, 'Failed to get logs');
    return reply.status(500).send({ error: 'Failed to get logs' });
  }
});

// Agent endpoints
app.post('/agents/dispatch', async (request, reply) => {
  const body = dispatchAgentSchema.parse(request.body);

  try {
    await agentManager.dispatch(body);
    return { success: true };
  } catch (err) {
    app.log.error({ err }, 'Failed to dispatch agent');
    return reply.status(500).send({ error: 'Failed to dispatch agent' });
  }
});

app.post('/agents/:agentId/resume', async (request, reply) => {
  const { agentId } = request.params as { agentId: string };
  const body = resumeAgentSchema.parse(request.body);

  try {
    await agentManager.resume(agentId, body);
    return { success: true };
  } catch (err) {
    app.log.error({ err }, 'Failed to resume agent');
    return reply.status(500).send({ error: 'Failed to resume agent' });
  }
});

app.post('/agents/:agentId/stop', async (request, reply) => {
  const { agentId } = request.params as { agentId: string };
  const { containerId } = request.body as { containerId?: string };

  try {
    await agentManager.stop(agentId, containerId);
    return { success: true };
  } catch (err) {
    app.log.error({ err }, 'Failed to stop agent');
    return reply.status(500).send({ error: 'Failed to stop agent' });
  }
});

// Graceful shutdown
const shutdown = async () => {
  app.log.info('Shutting down orchestrator...');
  healthChecker.stopAll();
  redis.disconnect();
  await app.close();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start
const port = parseInt(process.env.ORCHESTRATOR_PORT ?? '5000', 10);

try {
  await app.listen({ port, host: '0.0.0.0' });
  app.log.info(`Orchestrator running on port ${port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
