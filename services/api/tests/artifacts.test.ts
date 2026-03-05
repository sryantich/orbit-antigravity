import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { artifactsRoutes } from '../src/routes/artifacts.js';

const TEST_SECRET = 'test-secret-key';

describe('Artifacts Routes', () => {
  let app: ReturnType<typeof Fastify>;
  let mockPrisma: any;
  let authToken: string;

  beforeEach(async () => {
    app = Fastify();

    await app.register(cookie);
    await app.register(jwt, { secret: TEST_SECRET });

    mockPrisma = {
      artifact: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
        count: vi.fn().mockResolvedValue(0),
      },
    };

    app.decorate('prisma', mockPrisma);

    await app.register(artifactsRoutes, { prefix: '/artifacts' });

    authToken = app.jwt.sign({ userId: 'test-user-id', email: 'test@example.com' });
  });

  afterEach(async () => {
    await app.close();
  });

  const authHeaders = () => ({ Authorization: `Bearer ${authToken}` });

  describe('GET /artifacts', () => {
    it('should list user artifacts', async () => {
      const mockArtifacts = [
        { id: 'art-1', type: 'PLAN', status: 'PENDING', agent: { id: 'agent-1' } },
        { id: 'art-2', type: 'DIFF', status: 'APPROVED', agent: { id: 'agent-1' } },
      ];
      mockPrisma.artifact.findMany.mockResolvedValue(mockArtifacts);
      mockPrisma.artifact.count.mockResolvedValue(2);

      const response = await app.inject({
        method: 'GET',
        url: '/artifacts',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data).toHaveLength(2);
      expect(body.total).toBe(2);
    });

    it('should filter by status', async () => {
      mockPrisma.artifact.findMany.mockResolvedValue([]);
      mockPrisma.artifact.count.mockResolvedValue(0);

      await app.inject({
        method: 'GET',
        url: '/artifacts?status=PENDING',
        headers: authHeaders(),
      });

      expect(mockPrisma.artifact.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'PENDING' }),
        })
      );
    });

    it('should filter by type', async () => {
      mockPrisma.artifact.findMany.mockResolvedValue([]);
      mockPrisma.artifact.count.mockResolvedValue(0);

      await app.inject({
        method: 'GET',
        url: '/artifacts?type=DIFF',
        headers: authHeaders(),
      });

      expect(mockPrisma.artifact.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ type: 'DIFF' }),
        })
      );
    });
  });

  describe('GET /artifacts/:id', () => {
    it('should return artifact details', async () => {
      const mockArtifact = {
        id: 'art-1',
        type: 'PLAN',
        status: 'PENDING',
        content: { steps: ['step 1', 'step 2'] },
        agent: { id: 'agent-1', name: 'Test Agent' },
      };
      mockPrisma.artifact.findFirst.mockResolvedValue(mockArtifact);

      const response = await app.inject({
        method: 'GET',
        url: '/artifacts/art-1',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.artifact.id).toBe('art-1');
      expect(body.artifact.content.steps).toHaveLength(2);
    });

    it('should return 404 for non-existent artifact', async () => {
      mockPrisma.artifact.findFirst.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/artifacts/non-existent',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(404);
    });
  });
});
