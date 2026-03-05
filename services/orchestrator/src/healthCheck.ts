import Redis from 'ioredis';
import { ContainerManager } from './containerManager.js';

const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

interface MonitoredContainer {
  instanceId: string;
  containerId: string;
  interval: NodeJS.Timeout;
  consecutiveFailures: number;
}

export class HealthChecker {
  private monitors: Map<string, MonitoredContainer> = new Map();

  constructor(
    private containerManager: ContainerManager,
    private redis: Redis
  ) {}

  startMonitoring(instanceId: string, containerId: string): void {
    // Stop any existing monitor
    this.stopMonitoring(containerId);

    const monitor: MonitoredContainer = {
      instanceId,
      containerId,
      consecutiveFailures: 0,
      interval: setInterval(() => this.checkHealth(containerId), HEALTH_CHECK_INTERVAL),
    };

    this.monitors.set(containerId, monitor);
    console.log(`Started monitoring container ${containerId} for instance ${instanceId}`);
  }

  stopMonitoring(containerId: string): void {
    const monitor = this.monitors.get(containerId);
    if (monitor) {
      clearInterval(monitor.interval);
      this.monitors.delete(containerId);
      console.log(`Stopped monitoring container ${containerId}`);
    }
  }

  stopAll(): void {
    for (const [containerId] of this.monitors) {
      this.stopMonitoring(containerId);
    }
  }

  private async checkHealth(containerId: string): Promise<void> {
    const monitor = this.monitors.get(containerId);
    if (!monitor) return;

    try {
      const status = await this.containerManager.getContainerStatus(containerId);

      if (status === 'running') {
        // Reset failure count on success
        monitor.consecutiveFailures = 0;
      } else if (status === 'stopped') {
        // Container stopped gracefully
        await this.handleContainerStopped(monitor);
      } else {
        // Container in error state
        monitor.consecutiveFailures++;

        if (monitor.consecutiveFailures >= 3) {
          await this.handleContainerError(monitor);
        }
      }
    } catch (err) {
      console.error(`Health check failed for ${containerId}:`, err);
      monitor.consecutiveFailures++;

      if (monitor.consecutiveFailures >= 3) {
        await this.handleContainerError(monitor);
      }
    }
  }

  private async handleContainerStopped(monitor: MonitoredContainer): Promise<void> {
    console.log(`Container ${monitor.containerId} stopped`);

    await this.redis.publish(
      `instance:${monitor.instanceId}:status`,
      JSON.stringify({
        type: 'instance:status',
        payload: {
          instanceId: monitor.instanceId,
          status: 'STOPPED',
          containerId: monitor.containerId,
        },
      })
    );

    this.stopMonitoring(monitor.containerId);
  }

  private async handleContainerError(monitor: MonitoredContainer): Promise<void> {
    console.error(
      `Container ${monitor.containerId} is unhealthy after ${monitor.consecutiveFailures} failures`
    );

    await this.redis.publish(
      `instance:${monitor.instanceId}:status`,
      JSON.stringify({
        type: 'instance:status',
        payload: {
          instanceId: monitor.instanceId,
          status: 'ERROR',
          containerId: monitor.containerId,
        },
      })
    );

    // Attempt to get logs before cleanup
    try {
      const logs = await this.containerManager.getLogs(monitor.containerId, 50);
      console.error(`Last logs from ${monitor.containerId}:`, logs);
    } catch {
      // Ignore
    }

    // Clean up
    try {
      await this.containerManager.stopContainer(monitor.containerId);
    } catch {
      // Container might already be gone
    }

    this.stopMonitoring(monitor.containerId);
  }

  async getStats(): Promise<{
    monitored: number;
    healthy: number;
    unhealthy: number;
  }> {
    let healthy = 0;
    let unhealthy = 0;

    for (const [containerId] of this.monitors) {
      const status = await this.containerManager.getContainerStatus(containerId);
      if (status === 'running') {
        healthy++;
      } else {
        unhealthy++;
      }
    }

    return {
      monitored: this.monitors.size,
      healthy,
      unhealthy,
    };
  }
}
