import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { agentsRoutes } from '../src/routes/agents.js';

const TEST_SECRET = 'test-secret-key';

describe('Agents Routes', () => {
  let app: ReturnType<typeof Fastify>;
  let mockPrisma: any;
  let mockRedis: any;
  let authToken: string;

  beforeEach(async () => {
    app = Fastify();

    await app.register(cookie);
    await app.register(jwt, { secret: TEST_SECRET });

    mockPrisma = {
      agent: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      instance: {
        findFirst: vi.fn(),
      },
      artifact: {
        update: vi.fn(),
      },
    };

    mockRedis = {
      publish: vi.fn().mockResolvedValue(1),
    };

    app.decorate('prisma', mockPrisma);
    app.decorate('redis', mockRedis);

    await app.register(agentsRoutes, { prefix: '/agents' });

    authToken = app.jwt.sign({ userId: 'test-user-id', email: 'test@example.com' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({}),
    });
  });

  afterEach(async () => {
    await app.close();
    vi.restoreAllMocks();
  });

  const authHeaders = () => ({ Authorization: `Bearer ${authToken}` });

  describe('GET /agents', () => {
    it('should list user agents', async () => {
      const mockAgents = [
        { id: 'agent-1', name: 'Agent 1', status: 'RUNNING', instance: {}, artifacts: [] },
      ];
      mockPrisma.agent.findMany.mockResolvedValue(mockAgents);

      const response = await app.inject({
        method: 'GET',
        url: '/agents',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.agents).toHaveLength(1);
    });

    it('should filter by instanceId', async () => {
      mockPrisma.agent.findMany.mockResolvedValue([]);

      await app.inject({
        method: 'GET',
        url: '/agents?instanceId=inst-1',
        headers: authHeaders(),
      });

      expect(mockPrisma.agent.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ instanceId: 'inst-1' }),
        })
      );
    });
  });

  describe('POST /agents', () => {
    it('should dispatch a new agent', async () => {
      const mockInstance = {
        id: 'inst-1',
        status: 'RUNNING',
        containerId: 'container-123',
      };
      const mockAgent = {
        id: 'agent-1',
        name: 'New Agent',
        status: 'PENDING',
      };

      mockPrisma.instance.findFirst.mockResolvedValue(mockInstance);
      mockPrisma.agent.create.mockResolvedValue(mockAgent);

      const response = await app.inject({
        method: 'POST',
        url: '/agents',
        headers: authHeaders(),
        payload: {
          instanceId: 'inst-1',
          name: 'New Agent',
          prompt: 'Build a feature',
        },
      });

      expect(response.statusCode).toBe(201);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/agents/dispatch'),
        expect.any(Object)
      );
      expect(mockRedis.publish).toHaveBeenCalledWith('agent:created', expect.any(String));
    });

    it('should return 404 if instance not found', async () => {
      mockPrisma.instance.findFirst.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/agents',
        headers: authHeaders(),
        payload: {
          instanceId: 'non-existent',
          name: 'Agent',
          prompt: 'Do something',
        },
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 400 if instance not running', async () => {
      mockPrisma.instance.findFirst.mockResolvedValue({
        id: 'inst-1',
        status: 'STOPPED',
      });

      const response = await app.inject({
        method: 'POST',
        url: '/agents',
        headers: authHeaders(),
        payload: {
          instanceId: 'inst-1',
          name: 'Agent',
          prompt: 'Do something',
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /agents/:id', () => {
    it('should return agent details', async () => {
      const mockAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        instance: {},
        artifacts: [],
      };
      mockPrisma.agent.findFirst.mockResolvedValue(mockAgent);

      const response = await app.inject({
        method: 'GET',
        url: '/agents/agent-1',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.agent.id).toBe('agent-1');
    });

    it('should return 404 for non-existent agent', async () => {
      mockPrisma.agent.findFirst.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/agents/non-existent',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('POST /agents/:id/approve', () => {
    it('should approve pending artifact', async () => {
      const mockAgent = {
        id: 'agent-1',
        instance: { containerId: 'container-123' },
        artifacts: [{ id: 'artifact-1' }],
      };
      mockPrisma.agent.findFirst.mockResolvedValue(mockAgent);

      const response = await app.inject({
        method: 'POST',
        url: '/agents/agent-1/approve',
        headers: authHeaders(),
        payload: {},
      });

      expect(response.statusCode).toBe(200);
      expect(mockPrisma.artifact.update).toHaveBeenCalledWith({
        where: { id: 'artifact-1' },
        data: { status: 'APPROVED' },
      });
      expect(mockPrisma.agent.update).toHaveBeenCalledWith({
        where: { id: 'agent-1' },
        data: { status: 'RUNNING' },
      });
    });

    it('should return 400 if no pending artifact', async () => {
      mockPrisma.agent.findFirst.mockResolvedValue({
        id: 'agent-1',
        artifacts: [],
      });

      const response = await app.inject({
        method: 'POST',
        url: '/agents/agent-1/approve',
        headers: authHeaders(),
        payload: {},
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /agents/:id/reject', () => {
    it('should reject pending artifact with feedback', async () => {
      const mockAgent = {
        id: 'agent-1',
        instance: { containerId: 'container-123' },
        artifacts: [{ id: 'artifact-1' }],
      };
      mockPrisma.agent.findFirst.mockResolvedValue(mockAgent);

      const response = await app.inject({
        method: 'POST',
        url: '/agents/agent-1/reject',
        headers: authHeaders(),
        payload: { feedback: 'Please use a different approach' },
      });

      expect(response.statusCode).toBe(200);
      expect(mockPrisma.artifact.update).toHaveBeenCalledWith({
        where: { id: 'artifact-1' },
        data: { status: 'REJECTED' },
      });
      expect(mockRedis.publish).toHaveBeenCalledWith(
        'artifact:rejected',
        expect.stringContaining('Please use a different approach')
      );
    });
  });

  describe('POST /agents/:id/stop', () => {
    it('should stop a running agent', async () => {
      mockPrisma.agent.findFirst.mockResolvedValue({
        id: 'agent-1',
        instance: { containerId: 'container-123' },
      });

      const response = await app.inject({
        method: 'POST',
        url: '/agents/agent-1/stop',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      expect(mockPrisma.agent.update).toHaveBeenCalledWith({
        where: { id: 'agent-1' },
        data: { status: 'FAILED' },
      });
    });
  });
});
