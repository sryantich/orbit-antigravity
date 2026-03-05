import Docker, { Container, ContainerCreateOptions } from 'dockerode';
import { createDockerClient } from './docker.js';

const AG_IMAGE = process.env.AG_IMAGE ?? 'orbit-antigravity-base:latest';
const NETWORK_NAME = 'orbit-agents';

export class ContainerManager {
  private docker: Docker;
  private containers: Map<string, Container> = new Map();

  constructor() {
    this.docker = createDockerClient();
    this.ensureNetwork();
  }

  private async ensureNetwork() {
    try {
      await this.docker.getNetwork(NETWORK_NAME).inspect();
    } catch {
      await this.docker.createNetwork({
        Name: NETWORK_NAME,
        Driver: 'bridge',
        Internal: true, // Isolated network for agent containers
      });
    }
  }

  async checkHealth(): Promise<{ connected: boolean; version?: string }> {
    try {
      const info = await this.docker.version();
      return { connected: true, version: info.Version };
    } catch {
      return { connected: false };
    }
  }

  async createContainer(instanceId: string): Promise<{ id: string }> {
    const containerName = `ag-${instanceId.slice(0, 8)}`;

    const createOptions: ContainerCreateOptions = {
      Image: AG_IMAGE,
      name: containerName,
      Env: [`INSTANCE_ID=${instanceId}`, 'ANTIGRAVITY_HEADLESS=true', 'DISPLAY=:99'],
      Labels: {
        'orbit.instance': instanceId,
        'orbit.managed': 'true',
      },
      ExposedPorts: {
        '9222/tcp': {}, // Chrome DevTools Protocol
        '3333/tcp': {}, // Antigravity daemon
      },
      HostConfig: {
        NetworkMode: NETWORK_NAME,
        Memory: 2 * 1024 * 1024 * 1024, // 2GB
        NanoCpus: 2 * 1000000000, // 2 CPUs
        SecurityOpt: ['no-new-privileges'],
        CapDrop: ['ALL'],
        CapAdd: ['SYS_ADMIN'], // Required for Chrome sandbox
        AutoRemove: false,
        RestartPolicy: { Name: 'unless-stopped' },
      },
    };

    // Pull image if needed
    try {
      await this.docker.getImage(AG_IMAGE).inspect();
    } catch {
      console.log(`Pulling image ${AG_IMAGE}...`);
      await this.pullImage(AG_IMAGE);
    }

    const container = await this.docker.createContainer(createOptions);
    await container.start();

    this.containers.set(container.id, container);

    return { id: container.id };
  }

  private pullImage(imageName: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.docker.pull(imageName, (err: Error | null, stream: NodeJS.ReadableStream) => {
        if (err) return reject(err);

        this.docker.modem.followProgress(stream, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    });
  }

  async stopContainer(containerId: string): Promise<void> {
    const container = this.docker.getContainer(containerId);

    try {
      await container.stop({ t: 10 });
    } catch (err: any) {
      // Ignore if already stopped
      if (!err.message?.includes('already stopped')) {
        throw err;
      }
    }

    await container.remove({ force: true });
    this.containers.delete(containerId);
  }

  async getLogs(containerId: string, tail: number = 100): Promise<string> {
    const container = this.docker.getContainer(containerId);

    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail,
      timestamps: true,
    });

    // Demux stdout/stderr
    return logs.toString('utf-8');
  }

  async execInContainer(
    containerId: string,
    cmd: string[]
  ): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    const container = this.docker.getContainer(containerId);

    const exec = await container.exec({
      Cmd: cmd,
      AttachStdout: true,
      AttachStderr: true,
    });

    const stream = await exec.start({ hijack: true, stdin: false });

    return new Promise((resolve, reject) => {
      let stdout = '';
      let stderr = '';

      stream.on('data', (chunk: Buffer) => {
        // Docker stream protocol: first byte indicates stream type
        const type = chunk[0];
        const data = chunk.slice(8).toString('utf-8');

        if (type === 1) stdout += data;
        else if (type === 2) stderr += data;
      });

      stream.on('end', async () => {
        const inspect = await exec.inspect();
        resolve({
          stdout,
          stderr,
          exitCode: inspect.ExitCode ?? 0,
        });
      });

      stream.on('error', reject);
    });
  }

  async getContainerStatus(containerId: string): Promise<'running' | 'stopped' | 'error'> {
    try {
      const container = this.docker.getContainer(containerId);
      const info = await container.inspect();

      if (info.State.Running) return 'running';
      if (info.State.ExitCode === 0) return 'stopped';
      return 'error';
    } catch {
      return 'error';
    }
  }

  getContainer(containerId: string): Container {
    return this.docker.getContainer(containerId);
  }
}
