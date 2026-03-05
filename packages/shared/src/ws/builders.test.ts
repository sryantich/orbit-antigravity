import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createSubscribeEvent,
  createUnsubscribeEvent,
  createAgentDispatchEvent,
  createArtifactApproveEvent,
  createArtifactRejectEvent,
  createInstanceStatusEvent,
  createAgentStatusEvent,
  createAgentLogEvent,
  createArtifactCreatedEvent,
  createArtifactUpdatedEvent,
  createErrorEvent,
  createConnectedEvent,
  serializeEvent,
  parseEvent,
} from './builders';
import { InstanceStatus, AgentStatus, ArtifactType, ArtifactStatus } from '../types/index';
import type { Artifact, PlanContent } from '../types/index';

describe('WebSocket Event Builders', () => {
  describe('Client Event Builders', () => {
    describe('createSubscribeEvent', () => {
      it('creates a subscribe event', () => {
        const event = createSubscribeEvent('instance-123');
        expect(event).toEqual({
          type: 'subscribe',
          payload: { instanceId: 'instance-123' },
        });
      });
    });

    describe('createUnsubscribeEvent', () => {
      it('creates an unsubscribe event', () => {
        const event = createUnsubscribeEvent('instance-123');
        expect(event).toEqual({
          type: 'unsubscribe',
          payload: { instanceId: 'instance-123' },
        });
      });
    });

    describe('createAgentDispatchEvent', () => {
      it('creates an agent dispatch event without context', () => {
        const event = createAgentDispatchEvent('instance-123', 'My Agent', 'Build a feature');
        expect(event).toEqual({
          type: 'agent:dispatch',
          payload: {
            instanceId: 'instance-123',
            name: 'My Agent',
            prompt: 'Build a feature',
          },
        });
      });

      it('creates an agent dispatch event with context', () => {
        const event = createAgentDispatchEvent('instance-123', 'My Agent', 'Build a feature', {
          files: ['src/index.ts'],
          mcpConnections: [{ type: 'github', resourceId: 'repo-123' }],
        });
        expect(event).toEqual({
          type: 'agent:dispatch',
          payload: {
            instanceId: 'instance-123',
            name: 'My Agent',
            prompt: 'Build a feature',
            context: {
              files: ['src/index.ts'],
              mcpConnections: [{ type: 'github', resourceId: 'repo-123' }],
            },
          },
        });
      });
    });

    describe('createArtifactApproveEvent', () => {
      it('creates an artifact approve event', () => {
        const event = createArtifactApproveEvent('artifact-456');
        expect(event).toEqual({
          type: 'artifact:approve',
          payload: { artifactId: 'artifact-456' },
        });
      });
    });

    describe('createArtifactRejectEvent', () => {
      it('creates an artifact reject event without feedback', () => {
        const event = createArtifactRejectEvent('artifact-456');
        expect(event).toEqual({
          type: 'artifact:reject',
          payload: { artifactId: 'artifact-456' },
        });
      });

      it('creates an artifact reject event with feedback', () => {
        const event = createArtifactRejectEvent('artifact-456', 'Needs more tests');
        expect(event).toEqual({
          type: 'artifact:reject',
          payload: { artifactId: 'artifact-456', feedback: 'Needs more tests' },
        });
      });
    });
  });

  describe('Server Event Builders', () => {
    describe('createInstanceStatusEvent', () => {
      it('creates an instance status event without containerId', () => {
        const event = createInstanceStatusEvent('instance-123', InstanceStatus.RUNNING);
        expect(event).toEqual({
          type: 'instance:status',
          payload: {
            instanceId: 'instance-123',
            status: InstanceStatus.RUNNING,
          },
        });
      });

      it('creates an instance status event with containerId', () => {
        const event = createInstanceStatusEvent(
          'instance-123',
          InstanceStatus.RUNNING,
          'container-abc'
        );
        expect(event).toEqual({
          type: 'instance:status',
          payload: {
            instanceId: 'instance-123',
            status: InstanceStatus.RUNNING,
            containerId: 'container-abc',
          },
        });
      });
    });

    describe('createAgentStatusEvent', () => {
      it('creates an agent status event without progress', () => {
        const event = createAgentStatusEvent('agent-123', AgentStatus.RUNNING);
        expect(event).toEqual({
          type: 'agent:status',
          payload: {
            agentId: 'agent-123',
            status: AgentStatus.RUNNING,
          },
        });
      });

      it('creates an agent status event with progress', () => {
        const event = createAgentStatusEvent('agent-123', AgentStatus.RUNNING, {
          currentStep: 2,
          totalSteps: 5,
          description: 'Writing tests',
        });
        expect(event).toEqual({
          type: 'agent:status',
          payload: {
            agentId: 'agent-123',
            status: AgentStatus.RUNNING,
            progress: {
              currentStep: 2,
              totalSteps: 5,
              description: 'Writing tests',
            },
          },
        });
      });
    });

    describe('createAgentLogEvent', () => {
      beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2024-01-15T10:30:00.000Z'));
      });

      afterEach(() => {
        vi.useRealTimers();
      });

      it('creates an agent log event with default level', () => {
        const event = createAgentLogEvent('agent-123', 'Processing request');
        expect(event).toEqual({
          type: 'agent:log',
          payload: {
            agentId: 'agent-123',
            message: 'Processing request',
            level: 'info',
            timestamp: '2024-01-15T10:30:00.000Z',
          },
        });
      });

      it('creates an agent log event with custom level', () => {
        const event = createAgentLogEvent('agent-123', 'Warning message', 'warn');
        expect(event.payload.level).toBe('warn');
      });

      it('creates an agent log event with custom timestamp', () => {
        const event = createAgentLogEvent(
          'agent-123',
          'Message',
          'info',
          '2024-01-10T00:00:00.000Z'
        );
        expect(event.payload.timestamp).toBe('2024-01-10T00:00:00.000Z');
      });
    });

    describe('createArtifactCreatedEvent', () => {
      it('creates an artifact created event', () => {
        const artifact: Artifact = {
          id: 'artifact-123',
          type: ArtifactType.PLAN,
          content: {
            title: 'Test Plan',
            steps: [],
            filesAffected: [],
          } as PlanContent,
          status: ArtifactStatus.PENDING,
          agentId: 'agent-123',
          createdAt: new Date('2024-01-15'),
        };

        const event = createArtifactCreatedEvent(artifact);
        expect(event).toEqual({
          type: 'artifact:created',
          payload: { artifact },
        });
      });
    });

    describe('createArtifactUpdatedEvent', () => {
      it('creates an artifact updated event', () => {
        const artifact: Artifact = {
          id: 'artifact-123',
          type: ArtifactType.PLAN,
          content: {
            title: 'Test Plan',
            steps: [],
            filesAffected: [],
          } as PlanContent,
          status: ArtifactStatus.APPROVED,
          agentId: 'agent-123',
          createdAt: new Date('2024-01-15'),
        };

        const event = createArtifactUpdatedEvent(artifact);
        expect(event).toEqual({
          type: 'artifact:updated',
          payload: { artifact },
        });
      });
    });

    describe('createErrorEvent', () => {
      it('creates an error event', () => {
        const event = createErrorEvent('INVALID_REQUEST', 'The request was malformed');
        expect(event).toEqual({
          type: 'error',
          payload: {
            code: 'INVALID_REQUEST',
            message: 'The request was malformed',
          },
        });
      });
    });

    describe('createConnectedEvent', () => {
      it('creates a connected event', () => {
        const event = createConnectedEvent('session-abc-123');
        expect(event).toEqual({
          type: 'connected',
          payload: { sessionId: 'session-abc-123' },
        });
      });
    });
  });

  describe('Utility Functions', () => {
    describe('serializeEvent', () => {
      it('serializes events to JSON', () => {
        const event = createSubscribeEvent('instance-123');
        const json = serializeEvent(event);
        expect(json).toBe('{"type":"subscribe","payload":{"instanceId":"instance-123"}}');
      });
    });

    describe('parseEvent', () => {
      it('parses valid JSON', () => {
        const json = '{"type":"subscribe","payload":{"instanceId":"instance-123"}}';
        const event = parseEvent(json);
        expect(event).toEqual({
          type: 'subscribe',
          payload: { instanceId: 'instance-123' },
        });
      });

      it('returns null for invalid JSON', () => {
        const event = parseEvent('not valid json');
        expect(event).toBeNull();
      });

      it('returns null for empty string', () => {
        const event = parseEvent('');
        expect(event).toBeNull();
      });
    });
  });
});
