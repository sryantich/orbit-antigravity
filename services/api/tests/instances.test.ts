import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { instancesRoutes } from '../src/routes/instances.js';

const TEST_SECRET = 'test-secret-key';

describe('Instances Routes', () => {
  let app: ReturnType<typeof Fastify>;
  let mockPrisma: any;
  let mockRedis: any;
  let authToken: string;

  beforeEach(async () => {
    app = Fastify();

    // Register plugins like the real app
    await app.register(cookie);
    await app.register(jwt, { secret: TEST_SECRET });

    mockPrisma = {
      instance: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        delete: vi.fn(),
      },
    };

    mockRedis = {
      publish: vi.fn().mockResolvedValue(1),
      duplicate: vi.fn().mockReturnValue({
        subscribe: vi.fn().mockResolvedValue({}),
        on: vi.fn(),
        unsubscribe: vi.fn(),
        disconnect: vi.fn(),
      }),
    };

    app.decorate('prisma', mockPrisma);
    app.decorate('redis', mockRedis);

    await app.register(instancesRoutes, { prefix: '/instances' });

    // Create a real JWT token for testing
    authToken = app.jwt.sign({ userId: 'test-user-id', email: 'test@example.com' });

    // Mock fetch for orchestrator calls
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

  describe('GET /instances', () => {
    it('should list user instances', async () => {
      const mockInstances = [
        { id: 'inst-1', name: 'Test 1', status: 'RUNNING', agents: [] },
        { id: 'inst-2', name: 'Test 2', status: 'STOPPED', agents: [] },
      ];
      mockPrisma.instance.findMany.mockResolvedValue(mockInstances);

      const response = await app.inject({
        method: 'GET',
        url: '/instances',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.instances).toHaveLength(2);
      expect(mockPrisma.instance.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'test-user-id' },
        })
      );
    });
  });

  describe('POST /instances', () => {
    it('should create a new instance', async () => {
      const mockInstance = {
        id: 'new-inst',
        name: 'New Instance',
        status: 'PROVISIONING',
        region: 'us-central1',
      };
      mockPrisma.instance.create.mockResolvedValue(mockInstance);

      const response = await app.inject({
        method: 'POST',
        url: '/instances',
        headers: authHeaders(),
        payload: { name: 'New Instance' },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.instance.name).toBe('New Instance');
      expect(mockRedis.publish).toHaveBeenCalledWith('instance:created', expect.any(String));
    });

    it('should validate required fields', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/instances',
        headers: authHeaders(),
        payload: {},
      });

      expect(response.statusCode).toBe(500); // Zod throws
    });
  });

  describe('GET /instances/:id', () => {
    it('should return instance details', async () => {
      const mockInstance = {
        id: 'inst-1',
        name: 'Test',
        status: 'RUNNING',
        agents: [],
      };
      mockPrisma.instance.findFirst.mockResolvedValue(mockInstance);

      const response = await app.inject({
        method: 'GET',
        url: '/instances/inst-1',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.instance.id).toBe('inst-1');
    });

    it('should return 404 for non-existent instance', async () => {
      mockPrisma.instance.findFirst.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/instances/non-existent',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /instances/:id', () => {
    it('should delete an instance', async () => {
      const mockInstance = {
        id: 'inst-1',
        containerId: 'container-123',
      };
      mockPrisma.instance.findFirst.mockResolvedValue(mockInstance);
      mockPrisma.instance.delete.mockResolvedValue(mockInstance);

      const response = await app.inject({
        method: 'DELETE',
        url: '/instances/inst-1',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(200);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/containers/container-123'),
        expect.objectContaining({ method: 'DELETE' })
      );
      expect(mockRedis.publish).toHaveBeenCalledWith('instance:deleted', expect.any(String));
    });

    it('should return 404 for non-existent instance', async () => {
      mockPrisma.instance.findFirst.mockResolvedValue(null);

      const response = await app.inject({
        method: 'DELETE',
        url: '/instances/non-existent',
        headers: authHeaders(),
      });

      expect(response.statusCode).toBe(404);
    });
  });
});
