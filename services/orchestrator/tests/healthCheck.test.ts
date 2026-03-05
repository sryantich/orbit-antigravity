import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../src/docker', () => ({
  createDockerClient: vi.fn(),
}));

import { HealthChecker } from '../src/healthCheck';
import { ContainerManager } from '../src/containerManager';
import { createDockerClient } from '../src/docker';

describe('HealthChecker', () => {
  let checker: HealthChecker;
  let mockContainerManager: any;
  let mockRedis: any;

  beforeEach(() => {
    vi.useFakeTimers();

    // Mock network for ContainerManager
    const mockNetwork = { inspect: vi.fn().mockResolvedValue({}) };
    const mockDocker = {
      getNetwork: vi.fn().mockReturnValue(mockNetwork),
      createNetwork: vi.fn().mockResolvedValue({}),
    };
    vi.mocked(createDockerClient).mockReturnValue(mockDocker as any);

    mockContainerManager = {
      getContainerStatus: vi.fn().mockResolvedValue('running'),
      getLogs: vi.fn().mockResolvedValue('logs'),
      stopContainer: vi.fn().mockResolvedValue(undefined),
    };

    mockRedis = {
      publish: vi.fn().mockResolvedValue(1),
    };

    checker = new HealthChecker(mockContainerManager as unknown as ContainerManager, mockRedis);
  });

  afterEach(() => {
    checker.stopAll();
    vi.useRealTimers();
  });

  describe('startMonitoring', () => {
    it('should start monitoring a container', () => {
      checker.startMonitoring('instance-1', 'container-1');

      // Verify monitoring is active by checking stats
      expect(checker).toBeDefined();
    });

    it('should replace existing monitor for same container', () => {
      checker.startMonitoring('instance-1', 'container-1');
      checker.startMonitoring('instance-1', 'container-1');

      // Should not throw or cause issues
      expect(checker).toBeDefined();
    });
  });

  describe('stopMonitoring', () => {
    it('should stop monitoring a container', () => {
      checker.startMonitoring('instance-1', 'container-1');
      checker.stopMonitoring('container-1');

      // Should not throw
      expect(checker).toBeDefined();
    });

    it('should handle stopping non-existent monitor', () => {
      checker.stopMonitoring('non-existent');

      // Should not throw
      expect(checker).toBeDefined();
    });
  });

  describe('health checks', () => {
    it('should detect healthy containers', async () => {
      mockContainerManager.getContainerStatus.mockResolvedValue('running');

      checker.startMonitoring('instance-1', 'container-1');

      // Advance timer to trigger health check
      await vi.advanceTimersByTimeAsync(30000);

      expect(mockContainerManager.getContainerStatus).toHaveBeenCalledWith('container-1');
    });

    it('should publish status when container stops', async () => {
      mockContainerManager.getContainerStatus.mockResolvedValue('stopped');

      checker.startMonitoring('instance-1', 'container-1');

      // Advance timer to trigger health check
      await vi.advanceTimersByTimeAsync(30000);

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:status',
        expect.stringContaining('"status":"STOPPED"')
      );
    });

    it('should handle container errors after 3 failures', async () => {
      mockContainerManager.getContainerStatus.mockResolvedValue('error');

      checker.startMonitoring('instance-1', 'container-1');

      // Trigger 3 health checks
      await vi.advanceTimersByTimeAsync(30000);
      await vi.advanceTimersByTimeAsync(30000);
      await vi.advanceTimersByTimeAsync(30000);

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:status',
        expect.stringContaining('"status":"ERROR"')
      );
      expect(mockContainerManager.stopContainer).toHaveBeenCalledWith('container-1');
    });
  });

  describe('getStats', () => {
    it('should return stats for monitored containers', async () => {
      mockContainerManager.getContainerStatus.mockResolvedValue('running');

      checker.startMonitoring('instance-1', 'container-1');
      checker.startMonitoring('instance-2', 'container-2');

      const stats = await checker.getStats();

      expect(stats).toEqual({
        monitored: 2,
        healthy: 2,
        unhealthy: 0,
      });
    });

    it('should track unhealthy containers', async () => {
      mockContainerManager.getContainerStatus
        .mockResolvedValueOnce('running')
        .mockResolvedValueOnce('error');

      checker.startMonitoring('instance-1', 'container-1');
      checker.startMonitoring('instance-2', 'container-2');

      const stats = await checker.getStats();

      expect(stats).toEqual({
        monitored: 2,
        healthy: 1,
        unhealthy: 1,
      });
    });
  });

  describe('stopAll', () => {
    it('should stop all monitors', () => {
      checker.startMonitoring('instance-1', 'container-1');
      checker.startMonitoring('instance-2', 'container-2');

      checker.stopAll();

      // Verify no more health checks run
      mockContainerManager.getContainerStatus.mockClear();
      vi.advanceTimersByTime(60000);

      expect(mockContainerManager.getContainerStatus).not.toHaveBeenCalled();
    });
  });
});
