import { describe, it, expect, beforeEach } from 'vitest';
import { useAgentStore } from './agentStore';
import type {
  Instance,
  Agent,
  Artifact,
  InstanceStatus,
  AgentStatus,
  ArtifactType,
  ArtifactStatus,
} from '@orbit/shared';

const mockInstance: Instance = {
  id: 'inst-1',
  name: 'Test Instance',
  containerId: 'container-1',
  status: 'RUNNING' as InstanceStatus,
  region: 'us-central1',
  userId: 'user-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockAgent: Agent = {
  id: 'agent-1',
  name: 'Test Agent',
  prompt: 'Test prompt',
  status: 'RUNNING' as AgentStatus,
  instanceId: 'inst-1',
  userId: 'user-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockArtifact: Artifact = {
  id: 'artifact-1',
  type: 'PLAN' as ArtifactType,
  content: { title: 'Test', steps: [], filesAffected: [] },
  status: 'PENDING' as ArtifactStatus,
  agentId: 'agent-1',
  createdAt: new Date(),
};

describe('agentStore', () => {
  beforeEach(() => {
    useAgentStore.setState({
      instances: [],
      agents: [],
      artifacts: [],
      selectedInstanceId: null,
    });
  });

  it('should select instance', () => {
    useAgentStore.getState().selectInstance('inst-1');

    expect(useAgentStore.getState().selectedInstanceId).toBe('inst-1');
  });

  it('should clear selected instance', () => {
    useAgentStore.getState().selectInstance('inst-1');
    useAgentStore.getState().selectInstance(null);

    expect(useAgentStore.getState().selectedInstanceId).toBeNull();
  });

  it('should set instances', () => {
    useAgentStore.getState().setInstances([mockInstance]);

    expect(useAgentStore.getState().instances).toHaveLength(1);
    expect(useAgentStore.getState().instances[0].id).toBe('inst-1');
  });

  it('should add instance', () => {
    useAgentStore.getState().addInstance(mockInstance);

    expect(useAgentStore.getState().instances).toHaveLength(1);
  });

  it('should update instance', () => {
    useAgentStore.getState().setInstances([mockInstance]);
    useAgentStore.getState().updateInstance('inst-1', { name: 'Updated' });

    expect(useAgentStore.getState().instances[0].name).toBe('Updated');
  });

  it('should remove instance', () => {
    useAgentStore.getState().setInstances([mockInstance]);
    useAgentStore.getState().removeInstance('inst-1');

    expect(useAgentStore.getState().instances).toHaveLength(0);
  });

  it('should set agents', () => {
    useAgentStore.getState().setAgents([mockAgent]);

    expect(useAgentStore.getState().agents).toHaveLength(1);
  });

  it('should add agent', () => {
    useAgentStore.getState().addAgent(mockAgent);

    expect(useAgentStore.getState().agents).toHaveLength(1);
  });

  it('should update agent', () => {
    useAgentStore.getState().setAgents([mockAgent]);
    useAgentStore.getState().updateAgent('agent-1', { name: 'Updated Agent' });

    expect(useAgentStore.getState().agents[0].name).toBe('Updated Agent');
  });

  it('should set artifacts', () => {
    useAgentStore.getState().setArtifacts([mockArtifact]);

    expect(useAgentStore.getState().artifacts).toHaveLength(1);
  });

  it('should add artifact', () => {
    useAgentStore.getState().addArtifact(mockArtifact);

    expect(useAgentStore.getState().artifacts).toHaveLength(1);
  });

  it('should update artifact', () => {
    useAgentStore.getState().setArtifacts([mockArtifact]);
    useAgentStore.getState().updateArtifact('artifact-1', { status: 'APPROVED' as ArtifactStatus });

    expect(useAgentStore.getState().artifacts[0].status).toBe('APPROVED');
  });
});
