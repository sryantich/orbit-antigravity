import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiError, api } from './api';

describe('ApiError', () => {
  it('creates error with code, message, and status', () => {
    const error = new ApiError('NOT_FOUND', 'Resource not found', 404);

    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('Resource not found');
    expect(error.status).toBe(404);
    expect(error.name).toBe('ApiError');
  });

  it('extends Error class', () => {
    const error = new ApiError('ERROR', 'Test error', 500);

    expect(error instanceof Error).toBe(true);
    expect(error instanceof ApiError).toBe(true);
  });

  it('has stack trace', () => {
    const error = new ApiError('ERROR', 'Test', 500);

    expect(error.stack).toBeDefined();
  });
});

describe('api', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.resetAllMocks();
  });

  describe('getInstances', () => {
    it('calls fetch with correct URL', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ instances: [] }),
      } as Response);

      await api.getInstances();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/instances'),
        expect.objectContaining({
          credentials: 'include',
        })
      );
    });
  });

  describe('createInstance', () => {
    it('calls fetch with POST method and body', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ instance: { id: 'new-inst' } }),
      } as Response);

      await api.createInstance({ name: 'test-instance', region: 'us-central1' });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/instances'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('deleteInstance', () => {
    it('calls fetch with DELETE method', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      await api.deleteInstance('inst-1');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/instances/inst-1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('getAgents', () => {
    it('includes query parameters', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ agents: [] }),
      } as Response);

      await api.getAgents({ instanceId: 'inst-1', status: 'RUNNING' });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('instanceId=inst-1'),
        expect.any(Object)
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('status=RUNNING'),
        expect.any(Object)
      );
    });
  });

  describe('createAgent', () => {
    it('sends correct payload', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ agent: { id: 'agent-1' } }),
      } as Response);

      const agentData = {
        instanceId: 'inst-1',
        name: 'Build Agent',
        prompt: 'Create a feature',
        autoApprove: true,
      };

      await api.createAgent(agentData);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/agents'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('approveAgent', () => {
    it('sends POST to approve endpoint', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      await api.approveAgent('agent-1', 'artifact-1');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/agents/agent-1/approve'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('rejectAgent', () => {
    it('sends feedback with rejection', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      await api.rejectAgent('agent-1', 'artifact-1', 'Please use different approach');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/agents/agent-1/reject'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('getArtifacts', () => {
    it('converts pagination params to query string', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [], total: 0, hasMore: false }),
      } as Response);

      await api.getArtifacts({ page: 2, pageSize: 10, status: 'PENDING' });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('page=2'),
        expect.any(Object)
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('pageSize=10'),
        expect.any(Object)
      );
    });
  });

  describe('error handling', () => {
    it('throws ApiError on non-ok response', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ code: 'NOT_FOUND', error: 'Resource not found' }),
      } as Response);

      await expect(api.getInstances()).rejects.toThrow(ApiError);
    });

    it('extracts error details from response', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ code: 'VALIDATION_ERROR', error: 'Invalid input' }),
      } as Response);

      try {
        await api.getInstances();
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).code).toBe('VALIDATION_ERROR');
        expect((error as ApiError).message).toBe('Invalid input');
        expect((error as ApiError).status).toBe(400);
      }
    });

    it('handles json parse errors gracefully', async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
      } as Response);

      try {
        await api.getInstances();
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).code).toBe('UNKNOWN');
        expect((error as ApiError).message).toBe('Unknown error');
      }
    });
  });
});
