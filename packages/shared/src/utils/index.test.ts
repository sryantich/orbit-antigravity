import { describe, it, expect } from 'vitest';
import {
  isInstanceStatus,
  isAgentStatus,
  isArtifactType,
  isArtifactStatus,
  isInstance,
  isAgent,
  isArtifact,
  isPlanContent,
  isDiffContent,
  isTerminalAgentStatus,
  isActiveAgentStatus,
  getStatusColor,
  getStatusLabel,
} from './index';
import { InstanceStatus, AgentStatus, ArtifactType, ArtifactStatus } from '../types';

describe('Status type guards', () => {
  describe('isInstanceStatus', () => {
    it('returns true for valid status', () => {
      expect(isInstanceStatus('RUNNING')).toBe(true);
      expect(isInstanceStatus('PROVISIONING')).toBe(true);
      expect(isInstanceStatus('STOPPED')).toBe(true);
      expect(isInstanceStatus('ERROR')).toBe(true);
    });

    it('returns false for invalid status', () => {
      expect(isInstanceStatus('INVALID')).toBe(false);
      expect(isInstanceStatus('')).toBe(false);
    });
  });

  describe('isAgentStatus', () => {
    it('returns true for valid status', () => {
      expect(isAgentStatus('PENDING')).toBe(true);
      expect(isAgentStatus('RUNNING')).toBe(true);
      expect(isAgentStatus('AWAITING_APPROVAL')).toBe(true);
      expect(isAgentStatus('COMPLETED')).toBe(true);
      expect(isAgentStatus('FAILED')).toBe(true);
    });

    it('returns false for invalid status', () => {
      expect(isAgentStatus('INVALID')).toBe(false);
    });
  });

  describe('isArtifactType', () => {
    it('returns true for valid types', () => {
      expect(isArtifactType('PLAN')).toBe(true);
      expect(isArtifactType('DIFF')).toBe(true);
      expect(isArtifactType('SCREENSHOT')).toBe(true);
      expect(isArtifactType('LOG')).toBe(true);
    });

    it('returns false for invalid types', () => {
      expect(isArtifactType('INVALID')).toBe(false);
    });
  });

  describe('isArtifactStatus', () => {
    it('returns true for valid status', () => {
      expect(isArtifactStatus('PENDING')).toBe(true);
      expect(isArtifactStatus('APPROVED')).toBe(true);
      expect(isArtifactStatus('REJECTED')).toBe(true);
    });

    it('returns false for invalid status', () => {
      expect(isArtifactStatus('INVALID')).toBe(false);
    });
  });
});

describe('Entity type guards', () => {
  describe('isInstance', () => {
    it('returns true for valid instance', () => {
      const instance = {
        id: 'inst-1',
        name: 'Test',
        status: InstanceStatus.RUNNING,
        containerId: null,
        region: 'us-central1',
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      expect(isInstance(instance)).toBe(true);
    });

    it('returns false for invalid object', () => {
      expect(isInstance(null)).toBe(false);
      expect(isInstance({})).toBe(false);
      expect(isInstance({ id: '1' })).toBe(false);
    });
  });

  describe('isAgent', () => {
    it('returns true for valid agent', () => {
      const agent = {
        id: 'agent-1',
        name: 'Test Agent',
        prompt: 'Do something',
        status: AgentStatus.RUNNING,
        instanceId: 'inst-1',
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      expect(isAgent(agent)).toBe(true);
    });

    it('returns false for invalid object', () => {
      expect(isAgent(null)).toBe(false);
      expect(isAgent({})).toBe(false);
    });
  });

  describe('isArtifact', () => {
    it('returns true for valid artifact', () => {
      const artifact = {
        id: 'art-1',
        type: ArtifactType.PLAN,
        content: { title: 'Test', steps: [], filesAffected: [] },
        status: ArtifactStatus.PENDING,
        agentId: 'agent-1',
        createdAt: new Date(),
      };
      expect(isArtifact(artifact)).toBe(true);
    });

    it('returns false for invalid object', () => {
      expect(isArtifact(null)).toBe(false);
      expect(isArtifact({})).toBe(false);
    });
  });
});

describe('Content type guards', () => {
  describe('isPlanContent', () => {
    it('returns true for valid plan content', () => {
      expect(isPlanContent({ title: 'Plan', steps: [], filesAffected: [] })).toBe(true);
    });

    it('returns false for invalid content', () => {
      expect(isPlanContent({})).toBe(false);
      expect(isPlanContent(null)).toBe(false);
    });
  });

  describe('isDiffContent', () => {
    it('returns true for valid diff content', () => {
      expect(
        isDiffContent({
          filePath: 'src/test.ts',
          hunks: [],
          additions: 5,
          deletions: 2,
        })
      ).toBe(true);
    });

    it('returns false for invalid content', () => {
      expect(isDiffContent({})).toBe(false);
    });
  });
});

describe('Status helpers', () => {
  describe('isTerminalAgentStatus', () => {
    it('returns true for terminal statuses', () => {
      expect(isTerminalAgentStatus(AgentStatus.COMPLETED)).toBe(true);
      expect(isTerminalAgentStatus(AgentStatus.FAILED)).toBe(true);
    });

    it('returns false for non-terminal statuses', () => {
      expect(isTerminalAgentStatus(AgentStatus.PENDING)).toBe(false);
      expect(isTerminalAgentStatus(AgentStatus.RUNNING)).toBe(false);
      expect(isTerminalAgentStatus(AgentStatus.AWAITING_APPROVAL)).toBe(false);
    });
  });

  describe('isActiveAgentStatus', () => {
    it('returns true for active statuses', () => {
      expect(isActiveAgentStatus(AgentStatus.PENDING)).toBe(true);
      expect(isActiveAgentStatus(AgentStatus.RUNNING)).toBe(true);
      expect(isActiveAgentStatus(AgentStatus.AWAITING_APPROVAL)).toBe(true);
    });

    it('returns false for inactive statuses', () => {
      expect(isActiveAgentStatus(AgentStatus.COMPLETED)).toBe(false);
      expect(isActiveAgentStatus(AgentStatus.FAILED)).toBe(false);
    });
  });
});

describe('Display helpers', () => {
  describe('getStatusColor', () => {
    it('returns correct colors', () => {
      expect(getStatusColor(InstanceStatus.RUNNING)).toBe('green');
      expect(getStatusColor(InstanceStatus.ERROR)).toBe('red');
      expect(getStatusColor(AgentStatus.AWAITING_APPROVAL)).toBe('orange');
    });
  });

  describe('getStatusLabel', () => {
    it('returns human-readable labels', () => {
      expect(getStatusLabel(InstanceStatus.RUNNING)).toBe('Running');
      expect(getStatusLabel(AgentStatus.AWAITING_APPROVAL)).toBe('Awaiting Approval');
      expect(getStatusLabel(ArtifactStatus.PENDING)).toBe('Pending');
    });
  });
});
