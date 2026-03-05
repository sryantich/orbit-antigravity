import type { Artifact, AgentStatus, InstanceStatus } from '../types/index.js';

// ============================================
// Client -> Server Events
// ============================================

export interface WsSubscribeEvent {
  type: 'subscribe';
  payload: {
    instanceId: string;
  };
}

export interface WsUnsubscribeEvent {
  type: 'unsubscribe';
  payload: {
    instanceId: string;
  };
}

export interface WsAgentDispatchEvent {
  type: 'agent:dispatch';
  payload: {
    instanceId: string;
    name: string;
    prompt: string;
    context?: {
      files?: string[];
      mcpConnections?: Array<{
        type: string;
        resourceId: string;
      }>;
    };
  };
}

export interface WsArtifactApproveEvent {
  type: 'artifact:approve';
  payload: {
    artifactId: string;
  };
}

export interface WsArtifactRejectEvent {
  type: 'artifact:reject';
  payload: {
    artifactId: string;
    feedback?: string;
  };
}

export type WsClientEvent =
  | WsSubscribeEvent
  | WsUnsubscribeEvent
  | WsAgentDispatchEvent
  | WsArtifactApproveEvent
  | WsArtifactRejectEvent;

// ============================================
// Server -> Client Events
// ============================================

export interface WsInstanceStatusEvent {
  type: 'instance:status';
  payload: {
    instanceId: string;
    status: InstanceStatus;
    containerId?: string;
  };
}

export interface WsAgentStatusEvent {
  type: 'agent:status';
  payload: {
    agentId: string;
    status: AgentStatus;
    progress?: {
      currentStep: number;
      totalSteps: number;
      description: string;
    };
  };
}

export interface WsAgentLogEvent {
  type: 'agent:log';
  payload: {
    agentId: string;
    message: string;
    level: 'info' | 'warn' | 'error' | 'debug';
    timestamp: string;
  };
}

export interface WsArtifactCreatedEvent {
  type: 'artifact:created';
  payload: {
    artifact: Artifact;
  };
}

export interface WsArtifactUpdatedEvent {
  type: 'artifact:updated';
  payload: {
    artifact: Artifact;
  };
}

export interface WsErrorEvent {
  type: 'error';
  payload: {
    code: string;
    message: string;
  };
}

export interface WsConnectedEvent {
  type: 'connected';
  payload: {
    sessionId: string;
  };
}

export type WsServerEvent =
  | WsInstanceStatusEvent
  | WsAgentStatusEvent
  | WsAgentLogEvent
  | WsArtifactCreatedEvent
  | WsArtifactUpdatedEvent
  | WsErrorEvent
  | WsConnectedEvent;

// ============================================
// Utility Types
// ============================================

export type WsEventType = WsClientEvent['type'] | WsServerEvent['type'];

export function isClientEvent(event: unknown): event is WsClientEvent {
  if (!event || typeof event !== 'object') return false;
  const e = event as { type?: string };
  return [
    'subscribe',
    'unsubscribe',
    'agent:dispatch',
    'artifact:approve',
    'artifact:reject',
  ].includes(e.type ?? '');
}

export function isServerEvent(event: unknown): event is WsServerEvent {
  if (!event || typeof event !== 'object') return false;
  const e = event as { type?: string };
  return [
    'instance:status',
    'agent:status',
    'agent:log',
    'artifact:created',
    'artifact:updated',
    'error',
    'connected',
  ].includes(e.type ?? '');
}

// ============================================
// Event Builders
// ============================================

export {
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
} from './builders.js';
