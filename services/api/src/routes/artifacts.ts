import { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../middleware/auth.js';

export const artifactsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.addHook('onRequest', requireAuth);

  // List artifacts
  fastify.get('/', async (request) => {
    const userId = (request as any).userId as string;
    const {
      agentId,
      type,
      status,
      page = '1',
      pageSize = '20',
    } = request.query as {
      agentId?: string;
      type?: string;
      status?: string;
      page?: string;
      pageSize?: string;
    };

    const skip = (parseInt(page) - 1) * parseInt(pageSize);
    const take = parseInt(pageSize);

    const [artifacts, total] = await Promise.all([
      fastify.prisma.artifact.findMany({
        where: {
          agent: { userId },
          ...(agentId && { agentId }),
          ...(type && { type: type as any }),
          ...(status && { status: status as any }),
        },
        include: {
          agent: {
            select: { id: true, name: true, instanceId: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      fastify.prisma.artifact.count({
        where: {
          agent: { userId },
          ...(agentId && { agentId }),
          ...(type && { type: type as any }),
          ...(status && { status: status as any }),
        },
      }),
    ]);

    return {
      data: artifacts,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      hasMore: skip + artifacts.length < total,
    };
  });

  // Get artifact by ID
  fastify.get('/:id', async (request, reply) => {
    const userId = (request as any).userId as string;
    const { id } = request.params as { id: string };

    const artifact = await fastify.prisma.artifact.findFirst({
      where: {
        id,
        agent: { userId },
      },
      include: {
        agent: {
          select: { id: true, name: true, instanceId: true, prompt: true },
        },
      },
    });

    if (!artifact) {
      return reply.status(404).send({ error: 'Artifact not found' });
    }

    return { artifact };
  });

  // Get pending artifacts (for approval queue)
  fastify.get('/pending', async (request) => {
    const userId = (request as any).userId as string;

    const artifacts = await fastify.prisma.artifact.findMany({
      where: {
        status: 'PENDING',
        agent: { userId },
      },
      include: {
        agent: {
          select: { id: true, name: true, instanceId: true },
          include: {
            instance: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return { artifacts };
  });
};
