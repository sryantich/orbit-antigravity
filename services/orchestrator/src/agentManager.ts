import Redis from 'ioredis';
import { ContainerManager } from './containerManager.js';

interface DispatchParams {
  agentId: string;
  instanceId: string;
  containerId: string;
  prompt: string;
  context?: {
    files?: string[];
    mcpConnections?: Array<{ type: string; resourceId: string }>;
  };
  autoApprove: boolean;
}

interface ResumeParams {
  artifactId: string;
  action: 'approve' | 'reject';
  feedback?: string;
  containerId?: string;
}

interface AgentSession {
  agentId: string;
  instanceId: string;
  containerId: string;
  prompt: string;
  status: 'running' | 'paused' | 'completed' | 'failed';
  autoApprove: boolean;
}

export class AgentManager {
  private sessions: Map<string, AgentSession> = new Map();

  constructor(
    private containerManager: ContainerManager,
    private redis: Redis
  ) {}

  async dispatch(params: DispatchParams): Promise<void> {
    const session: AgentSession = {
      agentId: params.agentId,
      instanceId: params.instanceId,
      containerId: params.containerId,
      prompt: params.prompt,
      status: 'running',
      autoApprove: params.autoApprove,
    };

    this.sessions.set(params.agentId, session);

    // Publish status update
    await this.publishAgentStatus(params.instanceId, params.agentId, 'RUNNING');

    // Start the Antigravity agent inside the container
    this.runAgent(session, params.context).catch((err) => {
      console.error('Agent execution error:', err);
      this.handleAgentError(session, err);
    });
  }

  private async runAgent(
    session: AgentSession,
    context?: DispatchParams['context']
  ): Promise<void> {
    const { containerId, prompt, instanceId, agentId } = session;

    // Build the command to run Antigravity
    const contextArgs: string[] = [];
    if (context?.files?.length) {
      contextArgs.push('--files', context.files.join(','));
    }
    if (context?.mcpConnections?.length) {
      const mcpArg = context.mcpConnections.map((c) => `${c.type}:${c.resourceId}`).join(',');
      contextArgs.push('--mcp', mcpArg);
    }

    const cmd = [
      'antigravity',
      'run',
      '--prompt',
      prompt,
      '--mode',
      'headless',
      '--output',
      'json',
      ...contextArgs,
    ];

    // Log the start
    await this.publishAgentLog(
      instanceId,
      agentId,
      'info',
      `Starting agent with prompt: ${prompt.slice(0, 100)}...`
    );

    // Execute the command
    const result = await this.containerManager.execInContainer(containerId, cmd);

    if (result.exitCode !== 0) {
      throw new Error(`Agent exited with code ${result.exitCode}: ${result.stderr}`);
    }

    // Parse output for artifacts
    const output = this.parseAgentOutput(result.stdout);

    if (output.artifact && !session.autoApprove) {
      // Create artifact and wait for approval
      await this.createArtifact(session, output.artifact);
      session.status = 'paused';
      await this.publishAgentStatus(instanceId, agentId, 'AWAITING_APPROVAL', {
        currentStep: output.currentStep,
        totalSteps: output.totalSteps,
        description: output.artifact.description,
      });
    } else {
      // Agent completed or auto-approved
      session.status = 'completed';
      await this.publishAgentStatus(instanceId, agentId, 'COMPLETED');
      await this.publishAgentLog(instanceId, agentId, 'info', 'Agent completed successfully');
    }
  }

  private parseAgentOutput(stdout: string): {
    artifact?: { type: string; content: any; description: string };
    currentStep?: number;
    totalSteps?: number;
  } {
    try {
      // Attempt to parse JSON output from Antigravity
      const lines = stdout.split('\n').filter(Boolean);
      const lastJsonLine = lines.reverse().find((line) => line.startsWith('{'));

      if (lastJsonLine) {
        return JSON.parse(lastJsonLine);
      }
    } catch {
      // Fallback: no artifact
    }

    return {};
  }

  private async createArtifact(
    session: AgentSession,
    artifact: { type: string; content: any; description: string }
  ): Promise<void> {
    // Publish to Redis and let the API handle artifact creation
    await this.redis.publish(
      `artifact:create`,
      JSON.stringify({
        agentId: session.agentId,
        type: artifact.type.toUpperCase(),
        content: artifact.content,
      })
    );

    // Also publish to instance channel
    await this.redis.publish(
      `instance:${session.instanceId}:artifacts`,
      JSON.stringify({
        type: 'artifact:created',
        payload: {
          artifact: {
            id: 'pending',
            agentId: session.agentId,
            type: artifact.type.toUpperCase(),
            content: artifact.content,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          },
        },
      })
    );
  }

  async resume(agentId: string, params: ResumeParams): Promise<void> {
    const session = this.sessions.get(agentId);

    if (!session) {
      console.warn(`Session not found for agent ${agentId}`);
      return;
    }

    if (params.action === 'approve') {
      session.status = 'running';
      await this.publishAgentStatus(session.instanceId, agentId, 'RUNNING');
      await this.publishAgentLog(
        session.instanceId,
        agentId,
        'info',
        'Artifact approved, resuming execution'
      );

      // Continue agent execution
      const cmd = ['antigravity', 'continue', '--approved'];
      this.containerManager.execInContainer(session.containerId, cmd).catch((err) => {
        this.handleAgentError(session, err);
      });
    } else {
      // Rejection
      await this.publishAgentLog(
        session.instanceId,
        agentId,
        'warn',
        `Artifact rejected${params.feedback ? `: ${params.feedback}` : ''}`
      );

      // Continue with feedback
      const cmd = params.feedback
        ? ['antigravity', 'continue', '--rejected', '--feedback', params.feedback]
        : ['antigravity', 'continue', '--rejected'];

      this.containerManager.execInContainer(session.containerId, cmd).catch((err) => {
        this.handleAgentError(session, err);
      });
    }
  }

  async stop(agentId: string, containerId?: string): Promise<void> {
    const session = this.sessions.get(agentId);

    if (session) {
      session.status = 'failed';
      await this.publishAgentStatus(session.instanceId, agentId, 'FAILED');
      await this.publishAgentLog(session.instanceId, agentId, 'warn', 'Agent stopped by user');
      this.sessions.delete(agentId);
    }

    // Kill the antigravity process in the container
    if (containerId) {
      try {
        await this.containerManager.execInContainer(containerId, ['pkill', '-f', 'antigravity']);
      } catch {
        // Process might not exist
      }
    }
  }

  private async handleAgentError(session: AgentSession, error: Error): Promise<void> {
    session.status = 'failed';
    await this.publishAgentStatus(session.instanceId, session.agentId, 'FAILED');
    await this.publishAgentLog(
      session.instanceId,
      session.agentId,
      'error',
      `Agent error: ${error.message}`
    );
    this.sessions.delete(session.agentId);
  }

  private async publishAgentStatus(
    instanceId: string,
    agentId: string,
    status: string,
    progress?: { currentStep?: number; totalSteps?: number; description?: string }
  ): Promise<void> {
    await this.redis.publish(
      `instance:${instanceId}:agents`,
      JSON.stringify({
        type: 'agent:status',
        payload: { agentId, status, progress },
      })
    );
  }

  private async publishAgentLog(
    instanceId: string,
    agentId: string,
    level: 'info' | 'warn' | 'error' | 'debug',
    message: string
  ): Promise<void> {
    await this.redis.publish(
      `instance:${instanceId}:logs`,
      JSON.stringify({
        type: 'agent:log',
        payload: {
          agentId,
          message,
          level,
          timestamp: new Date().toISOString(),
        },
      })
    );
  }
}
