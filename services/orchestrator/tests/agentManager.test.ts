import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AgentManager } from '../src/agentManager';
import { ContainerManager } from '../src/containerManager';

// Mock ContainerManager
vi.mock('../src/containerManager');

// Mock Redis
vi.mock('ioredis', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      publish: vi.fn().mockResolvedValue(1),
    })),
  };
});

describe('AgentManager', () => {
  let agentManager: AgentManager;
  let mockContainerManager: any;
  let mockRedis: any;

  beforeEach(() => {
    vi.clearAllMocks();

    mockRedis = {
      publish: vi.fn().mockResolvedValue(1),
    };

    mockContainerManager = {
      execInContainer: vi.fn(),
    };

    vi.mocked(ContainerManager).mockImplementation(() => mockContainerManager);

    agentManager = new AgentManager(mockContainerManager, mockRedis as any);
  });

  describe('dispatch', () => {
    it('should create a session and publish running status', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        autoApprove: false,
      });

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:agents',
        expect.stringContaining('"status":"RUNNING"')
      );
    });

    it('should execute antigravity command in container', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Build a web app',
        autoApprove: true,
      });

      // Wait for async execution
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith(
        'container-1',
        expect.arrayContaining(['antigravity', 'run', '--prompt', 'Build a web app'])
      );
    });

    it('should include file context in command', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        context: {
          files: ['src/index.ts', 'package.json'],
        },
        autoApprove: true,
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith(
        'container-1',
        expect.arrayContaining(['--files', 'src/index.ts,package.json'])
      );
    });

    it('should include MCP connections in command', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        context: {
          mcpConnections: [{ type: 'github', resourceId: 'repo-123' }],
        },
        autoApprove: true,
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith(
        'container-1',
        expect.arrayContaining(['--mcp', 'github:repo-123'])
      );
    });

    it('should publish error on execution failure', async () => {
      mockContainerManager.execInContainer.mockRejectedValue(new Error('Container exec failed'));

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        autoApprove: false,
      });

      // Wait for async error handling
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:agents',
        expect.stringContaining('"status":"FAILED"')
      );
    });

    it('should publish artifact on non-zero exit code', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 1,
        stdout: '',
        stderr: 'Syntax error',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        autoApprove: false,
      });

      // Wait for async error handling
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:agents',
        expect.stringContaining('"status":"FAILED"')
      );
    });
  });

  describe('resume', () => {
    beforeEach(async () => {
      // First dispatch an agent to create a session
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: JSON.stringify({
          artifact: { type: 'diff', content: {}, description: 'Code changes' },
        }),
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        autoApprove: false,
      });

      await new Promise((resolve) => setTimeout(resolve, 50));
      vi.clearAllMocks();
    });

    it('should resume with approve action', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.resume('agent-1', {
        artifactId: 'artifact-1',
        action: 'approve',
      });

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:agents',
        expect.stringContaining('"status":"RUNNING"')
      );

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith('container-1', [
        'antigravity',
        'continue',
        '--approved',
      ]);
    });

    it('should resume with reject action', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.resume('agent-1', {
        artifactId: 'artifact-1',
        action: 'reject',
        feedback: 'Please use different approach',
      });

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith('container-1', [
        'antigravity',
        'continue',
        '--rejected',
        '--feedback',
        'Please use different approach',
      ]);
    });

    it('should handle resume for non-existent session', async () => {
      await agentManager.resume('non-existent-agent', {
        artifactId: 'artifact-1',
        action: 'approve',
      });

      expect(mockContainerManager.execInContainer).not.toHaveBeenCalled();
    });
  });

  describe('stop', () => {
    beforeEach(async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '{}',
        stderr: '',
      });

      await agentManager.dispatch({
        agentId: 'agent-1',
        instanceId: 'instance-1',
        containerId: 'container-1',
        prompt: 'Test prompt',
        autoApprove: true,
      });

      await new Promise((resolve) => setTimeout(resolve, 50));
      vi.clearAllMocks();
    });

    it('should stop agent and publish failed status', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '',
        stderr: '',
      });

      await agentManager.stop('agent-1', 'container-1');

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:agents',
        expect.stringContaining('"status":"FAILED"')
      );

      expect(mockRedis.publish).toHaveBeenCalledWith(
        'instance:instance-1:logs',
        expect.stringContaining('Agent stopped by user')
      );
    });

    it('should kill antigravity process in container', async () => {
      mockContainerManager.execInContainer.mockResolvedValue({
        exitCode: 0,
        stdout: '',
        stderr: '',
      });

      await agentManager.stop('agent-1', 'container-1');

      expect(mockContainerManager.execInContainer).toHaveBeenCalledWith('container-1', [
        'pkill',
        '-f',
        'antigravity',
      ]);
    });

    it('should handle pkill failure gracefully', async () => {
      mockContainerManager.execInContainer.mockRejectedValue(new Error('No process found'));

      // Should not throw
      await expect(agentManager.stop('agent-1', 'container-1')).resolves.not.toThrow();
    });
  });
});
