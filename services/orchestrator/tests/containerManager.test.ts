import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Docker client
vi.mock('../src/docker', () => ({
  createDockerClient: vi.fn(),
}));

import { ContainerManager } from '../src/containerManager';
import { createDockerClient } from '../src/docker';

describe('ContainerManager', () => {
  let manager: ContainerManager;
  let mockDocker: any;
  let mockNetwork: any;

  beforeEach(() => {
    mockNetwork = {
      inspect: vi.fn().mockResolvedValue({}),
    };

    mockDocker = {
      version: vi.fn().mockResolvedValue({ Version: '24.0.0' }),
      getNetwork: vi.fn().mockReturnValue(mockNetwork),
      createNetwork: vi.fn().mockResolvedValue({}),
      getImage: vi.fn(),
      getContainer: vi.fn(),
      createContainer: vi.fn(),
      pull: vi.fn(),
      modem: {
        followProgress: vi.fn((stream, callback) => callback(null)),
      },
    };

    vi.mocked(createDockerClient).mockReturnValue(mockDocker);
    manager = new ContainerManager();
  });

  describe('checkHealth', () => {
    it('should return connected true with version', async () => {
      mockDocker.version.mockResolvedValue({ Version: '24.0.0' });

      const result = await manager.checkHealth();

      expect(result).toEqual({ connected: true, version: '24.0.0' });
    });

    it('should return connected false on error', async () => {
      mockDocker.version.mockRejectedValue(new Error('Connection refused'));

      const result = await manager.checkHealth();

      expect(result).toEqual({ connected: false });
    });
  });

  describe('createContainer', () => {
    it('should create and start a container', async () => {
      const mockImage = { inspect: vi.fn().mockResolvedValue({}) };
      mockDocker.getImage.mockReturnValue(mockImage);

      const mockContainer = {
        id: 'test-container-123',
        start: vi.fn().mockResolvedValue({}),
      };
      mockDocker.createContainer.mockResolvedValue(mockContainer);

      const result = await manager.createContainer('test-instance-id');

      expect(mockDocker.createContainer).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'ag-test-ins',
          Image: expect.any(String),
          Labels: expect.objectContaining({
            'orbit.instance': 'test-instance-id',
            'orbit.managed': 'true',
          }),
        })
      );
      expect(mockContainer.start).toHaveBeenCalled();
      expect(result.id).toBe('test-container-123');
    });

    it('should pull image if not found locally', async () => {
      const mockImage = {
        inspect: vi.fn().mockRejectedValue(new Error('not found')),
      };
      mockDocker.getImage.mockReturnValue(mockImage);

      mockDocker.pull.mockImplementation(
        (image: string, callback: (err: Error | null, stream: any) => void) => {
          callback(null, { pipe: vi.fn() });
        }
      );

      const mockContainer = {
        id: 'test-container-123',
        start: vi.fn().mockResolvedValue({}),
      };
      mockDocker.createContainer.mockResolvedValue(mockContainer);

      await manager.createContainer('test-instance-id');

      expect(mockDocker.pull).toHaveBeenCalled();
    });
  });

  describe('stopContainer', () => {
    it('should stop and remove a container', async () => {
      const mockContainer = {
        stop: vi.fn().mockResolvedValue({}),
        remove: vi.fn().mockResolvedValue({}),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      await manager.stopContainer('test-container-123');

      expect(mockDocker.getContainer).toHaveBeenCalledWith('test-container-123');
      expect(mockContainer.stop).toHaveBeenCalledWith({ t: 10 });
      expect(mockContainer.remove).toHaveBeenCalledWith({ force: true });
    });

    it('should handle already stopped containers', async () => {
      const mockContainer = {
        stop: vi.fn().mockRejectedValue(new Error('container already stopped')),
        remove: vi.fn().mockResolvedValue({}),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      await manager.stopContainer('test-container-123');

      expect(mockContainer.remove).toHaveBeenCalled();
    });
  });

  describe('getContainerStatus', () => {
    it('should return running for a running container', async () => {
      const mockContainer = {
        inspect: vi.fn().mockResolvedValue({
          State: { Running: true, ExitCode: 0 },
        }),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      const status = await manager.getContainerStatus('test-container');

      expect(status).toBe('running');
    });

    it('should return stopped for a gracefully stopped container', async () => {
      const mockContainer = {
        inspect: vi.fn().mockResolvedValue({
          State: { Running: false, ExitCode: 0 },
        }),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      const status = await manager.getContainerStatus('test-container');

      expect(status).toBe('stopped');
    });

    it('should return error for a failed container', async () => {
      const mockContainer = {
        inspect: vi.fn().mockResolvedValue({
          State: { Running: false, ExitCode: 1 },
        }),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      const status = await manager.getContainerStatus('test-container');

      expect(status).toBe('error');
    });

    it('should return error when container not found', async () => {
      const mockContainer = {
        inspect: vi.fn().mockRejectedValue(new Error('not found')),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      const status = await manager.getContainerStatus('non-existent');

      expect(status).toBe('error');
    });
  });

  describe('getLogs', () => {
    it('should fetch container logs', async () => {
      const mockContainer = {
        logs: vi.fn().mockResolvedValue(Buffer.from('test log output')),
      };
      mockDocker.getContainer.mockReturnValue(mockContainer);

      const logs = await manager.getLogs('test-container', 50);

      expect(mockContainer.logs).toHaveBeenCalledWith({
        stdout: true,
        stderr: true,
        tail: 50,
        timestamps: true,
      });
      expect(logs).toBe('test log output');
    });
  });
});
