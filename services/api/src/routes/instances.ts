import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';

const createInstanceSchema = z.object({
  name: z.string().min(1).max(100),
  region: z.string().default('us-central1'),
});

export const instancesRoutes: FastifyPluginAsync = async (fastify) => {
  // Apply auth to all routes
  fastify.addHook('onRequest', requireAuth);

  // List user's instances
  fastify.get('/', async (request) => {
    const userId = (request as any).userId as string;

    const instances = await fastify.prisma.instance.findMany({
      where: { userId },
      include: {
        agents: {
          select: { id: true, name: true, status: true },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { instances };
  });

  // Create new instance
  fastify.post('/', async (request, reply) => {
    const userId = (request as any).userId as string;
    const body = createInstanceSchema.parse(request.body);

    // Create instance record
    const instance = await fastify.prisma.instance.create({
      data: {
        name: body.name,
        region: body.region,
        status: 'PROVISIONING',
        userId,
      },
    });

    // Trigger container provisioning via orchestrator
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
    try {
      const response = await fetch(`${orchestratorUrl}/containers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: instance.id,
          region: body.region,
        }),
      });

      if (!response.ok) {
        fastify.log.error('Orchestrator provisioning failed');
      }
    } catch (err) {
      fastify.log.error({ err }, 'Failed to contact orchestrator');
    }

    // Publish event for real-time updates
    await fastify.redis.publish(
      'instance:created',
      JSON.stringify({
        instanceId: instance.id,
        userId,
      })
    );

    return reply.status(201).send({ instance });
  });

  // Get instance by ID
  fastify.get('/:id', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const instance = await fastify.prisma.instance.findFirst({
      where: { id, userId },
      include: {
        agents: {
          include: {
            artifacts: {
              take: 5,
              orderBy: { createdAt: 'desc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!instance) {
      return reply.status(404).send({ error: 'Instance not found' });
    }

    return { instance };
  });

  // Delete instance
  fastify.delete('/:id', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const instance = await fastify.prisma.instance.findFirst({
      where: { id, userId },
    });

    if (!instance) {
      return reply.status(404).send({ error: 'Instance not found' });
    }

    // Trigger container termination
    if (instance.containerId) {
      const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
      try {
        await fetch(`${orchestratorUrl}/containers/${instance.containerId}`, {
          method: 'DELETE',
        });
      } catch (err) {
        fastify.log.error({ err }, 'Failed to terminate container');
      }
    }

    // Delete from database
    await fastify.prisma.instance.delete({ where: { id } });

    // Publish event
    await fastify.redis.publish(
      'instance:deleted',
      JSON.stringify({
        instanceId: id,
        userId,
      })
    );

    return { success: true };
  });

  // Get instance logs (SSE stream)
  fastify.get('/:id/logs', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const instance = await fastify.prisma.instance.findFirst({
      where: { id, userId },
    });

    if (!instance) {
      return reply.status(404).send({ error: 'Instance not found' });
    }

    // Set up SSE
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');

    // Subscribe to Redis channel for this instance's logs
    const subscriber = fastify.redis.duplicate();
    await subscriber.subscribe(`instance:${id}:logs`);

    subscriber.on('message', (_channel, message) => {
      reply.raw.write(`data: ${message}\n\n`);
    });

    // Clean up on disconnect
    request.raw.on('close', () => {
      subscriber.unsubscribe();
      subscriber.disconnect();
    });

    // Keep connection alive
    const keepAlive = setInterval(() => {
      reply.raw.write(':keepalive\n\n');
    }, 15000);

    request.raw.on('close', () => {
      clearInterval(keepAlive);
    });
  });
};
