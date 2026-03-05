import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';

const dispatchAgentSchema = z.object({
  instanceId: z.string(),
  name: z.string().min(1).max(100),
  prompt: z.string().min(1).max(10000),
  context: z
    .object({
      files: z.array(z.string()).optional(),
      mcpConnections: z
        .array(
          z.object({
            type: z.string(),
            resourceId: z.string(),
            label: z.string().optional(),
          })
        )
        .optional(),
    })
    .optional(),
  autoApprove: z.boolean().default(false),
});

const approveSchema = z.object({
  artifactId: z.string().optional(),
});

const rejectSchema = z.object({
  artifactId: z.string().optional(),
  feedback: z.string().optional(),
});

export const agentsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.addHook('onRequest', requireAuth);

  // List user's agents
  fastify.get('/', async (request) => {
    const userId = (request as any).userId as string;
    const { instanceId, status } = request.query as { instanceId?: string; status?: string };

    const agents = await fastify.prisma.agent.findMany({
      where: {
        userId,
        ...(instanceId && { instanceId }),
        ...(status && { status: status as any }),
      },
      include: {
        instance: { select: { id: true, name: true, status: true } },
        artifacts: {
          where: { status: 'PENDING' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { agents };
  });

  // Dispatch new agent
  fastify.post('/', async (request, reply) => {
    const userId = (request as any).userId as string;
    const body = dispatchAgentSchema.parse(request.body);

    // Verify instance belongs to user and is running
    const instance = await fastify.prisma.instance.findFirst({
      where: { id: body.instanceId, userId },
    });

    if (!instance) {
      return reply.status(404).send({ error: 'Instance not found' });
    }

    if (instance.status !== 'RUNNING') {
      return reply.status(400).send({ error: 'Instance is not running' });
    }

    // Create agent record
    const agent = await fastify.prisma.agent.create({
      data: {
        name: body.name,
        prompt: body.prompt,
        status: 'PENDING',
        instanceId: body.instanceId,
        userId,
      },
    });

    // Dispatch to orchestrator
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
    try {
      await fetch(`${orchestratorUrl}/agents/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: agent.id,
          instanceId: body.instanceId,
          containerId: instance.containerId,
          prompt: body.prompt,
          context: body.context,
          autoApprove: body.autoApprove,
        }),
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to dispatch agent');
      // Update status to failed
      await fastify.prisma.agent.update({
        where: { id: agent.id },
        data: { status: 'FAILED' },
      });
      return reply.status(500).send({ error: 'Failed to dispatch agent' });
    }

    // Publish event
    await fastify.redis.publish(
      'agent:created',
      JSON.stringify({
        agentId: agent.id,
        instanceId: body.instanceId,
        userId,
      })
    );

    return reply.status(201).send({ agent });
  });

  // Get agent details
  fastify.get('/:id', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const agent = await fastify.prisma.agent.findFirst({
      where: { id, userId },
      include: {
        instance: { select: { id: true, name: true, status: true } },
        artifacts: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!agent) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    return { agent };
  });

  // Approve agent's pending artifact
  fastify.post('/:id/approve', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };
    const body = approveSchema.parse(request.body ?? {});

    const agent = await fastify.prisma.agent.findFirst({
      where: { id, userId },
      include: {
        instance: true,
        artifacts: {
          where: { status: 'PENDING' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!agent) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    const artifactId = body.artifactId ?? agent.artifacts[0]?.id;
    if (!artifactId) {
      return reply.status(400).send({ error: 'No pending artifact to approve' });
    }

    // Update artifact status
    await fastify.prisma.artifact.update({
      where: { id: artifactId },
      data: { status: 'APPROVED' },
    });

    // Update agent status back to running
    await fastify.prisma.agent.update({
      where: { id },
      data: { status: 'RUNNING' },
    });

    // Notify orchestrator to resume
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
    try {
      await fetch(`${orchestratorUrl}/agents/${id}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artifactId,
          action: 'approve',
          containerId: agent.instance.containerId,
        }),
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to resume agent');
    }

    // Publish event
    await fastify.redis.publish(
      'artifact:approved',
      JSON.stringify({
        artifactId,
        agentId: id,
        userId,
      })
    );

    return { success: true, artifactId };
  });

  // Reject agent's pending artifact
  fastify.post('/:id/reject', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };
    const body = rejectSchema.parse(request.body ?? {});

    const agent = await fastify.prisma.agent.findFirst({
      where: { id, userId },
      include: {
        instance: true,
        artifacts: {
          where: { status: 'PENDING' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!agent) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    const artifactId = body.artifactId ?? agent.artifacts[0]?.id;
    if (!artifactId) {
      return reply.status(400).send({ error: 'No pending artifact to reject' });
    }

    // Update artifact status
    await fastify.prisma.artifact.update({
      where: { id: artifactId },
      data: { status: 'REJECTED' },
    });

    // Notify orchestrator with feedback
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
    try {
      await fetch(`${orchestratorUrl}/agents/${id}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artifactId,
          action: 'reject',
          feedback: body.feedback,
          containerId: agent.instance.containerId,
        }),
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to send rejection');
    }

    // Publish event
    await fastify.redis.publish(
      'artifact:rejected',
      JSON.stringify({
        artifactId,
        agentId: id,
        feedback: body.feedback,
        userId,
      })
    );

    return { success: true, artifactId };
  });

  // Stop agent
  fastify.post('/:id/stop', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const agent = await fastify.prisma.agent.findFirst({
      where: { id, userId },
      include: { instance: true },
    });

    if (!agent) {
      return reply.status(404).send({ error: 'Agent not found' });
    }

    // Stop via orchestrator
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
    try {
      await fetch(`${orchestratorUrl}/agents/${id}/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ containerId: agent.instance.containerId }),
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to stop agent');
    }

    // Update status
    await fastify.prisma.agent.update({
      where: { id },
      data: { status: 'FAILED' },
    });

    return { success: true };
  });
};
