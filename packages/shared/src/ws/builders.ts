/**
 * Type-safe builder functions for WebSocket events
 */

import type { Artifact, AgentStatus, InstanceStatus } from '../types/index.js';
import type {
  WsSubscribeEvent,
  WsUnsubscribeEvent,
  WsAgentDispatchEvent,
  WsArtifactApproveEvent,
  WsArtifactRejectEvent,
  WsInstanceStatusEvent,
  WsAgentStatusEvent,
  WsAgentLogEvent,
  WsArtifactCreatedEvent,
  WsArtifactUpdatedEvent,
  WsErrorEvent,
  WsConnectedEvent,
} from './index.js';

// ============================================
// Client Event Builders
// ============================================

/**
 * Create a subscribe event
 */
export function createSubscribeEvent(instanceId: string): WsSubscribeEvent {
  return {
    type: 'subscribe',
    payload: { instanceId },
  };
}

/**
 * Create an unsubscribe event
 */
export function createUnsubscribeEvent(instanceId: string): WsUnsubscribeEvent {
  return {
    type: 'unsubscribe',
    payload: { instanceId },
  };
}

/**
 * Create an agent dispatch event
 */
export function createAgentDispatchEvent(
  instanceId: string,
  name: string,
  prompt: string,
  context?: {
    files?: string[];
    mcpConnections?: Array<{
      type: string;
      resourceId: string;
    }>;
  }
): WsAgentDispatchEvent {
  return {
    type: 'agent:dispatch',
    payload: {
      instanceId,
      name,
      prompt,
      ...(context && { context }),
    },
  };
}

/**
 * Create an artifact approve event
 */
export function createArtifactApproveEvent(artifactId: string): WsArtifactApproveEvent {
  return {
    type: 'artifact:approve',
    payload: { artifactId },
  };
}

/**
 * Create an artifact reject event
 */
export function createArtifactRejectEvent(
  artifactId: string,
  feedback?: string
): WsArtifactRejectEvent {
  return {
    type: 'artifact:reject',
    payload: {
      artifactId,
      ...(feedback && { feedback }),
    },
  };
}

// ============================================
// Server Event Builders
// ============================================

/**
 * Create an instance status event
 */
export function createInstanceStatusEvent(
  instanceId: string,
  status: InstanceStatus,
  containerId?: string
): WsInstanceStatusEvent {
  return {
    type: 'instance:status',
    payload: {
      instanceId,
      status,
      ...(containerId && { containerId }),
    },
  };
}

/**
 * Create an agent status event
 */
export function createAgentStatusEvent(
  agentId: string,
  status: AgentStatus,
  progress?: {
    currentStep: number;
    totalSteps: number;
    description: string;
  }
): WsAgentStatusEvent {
  return {
    type: 'agent:status',
    payload: {
      agentId,
      status,
      ...(progress && { progress }),
    },
  };
}

/**
 * Create an agent log event
 */
export function createAgentLogEvent(
  agentId: string,
  message: string,
  level: 'info' | 'warn' | 'error' | 'debug' = 'info',
  timestamp?: string
): WsAgentLogEvent {
  return {
    type: 'agent:log',
    payload: {
      agentId,
      message,
      level,
      timestamp: timestamp ?? new Date().toISOString(),
    },
  };
}

/**
 * Create an artifact created event
 */
export function createArtifactCreatedEvent(artifact: Artifact): WsArtifactCreatedEvent {
  return {
    type: 'artifact:created',
    payload: { artifact },
  };
}

/**
 * Create an artifact updated event
 */
export function createArtifactUpdatedEvent(artifact: Artifact): WsArtifactUpdatedEvent {
  return {
    type: 'artifact:updated',
    payload: { artifact },
  };
}

/**
 * Create an error event
 */
export function createErrorEvent(code: string, message: string): WsErrorEvent {
  return {
    type: 'error',
    payload: { code, message },
  };
}

/**
 * Create a connected event
 */
export function createConnectedEvent(sessionId: string): WsConnectedEvent {
  return {
    type: 'connected',
    payload: { sessionId },
  };
}

// ============================================
// Utility Functions
// ============================================

/**
 * Serialize a WebSocket event to JSON string
 */
export function serializeEvent(
  event:
    | WsSubscribeEvent
    | WsUnsubscribeEvent
    | WsAgentDispatchEvent
    | WsArtifactApproveEvent
    | WsArtifactRejectEvent
    | WsInstanceStatusEvent
    | WsAgentStatusEvent
    | WsAgentLogEvent
    | WsArtifactCreatedEvent
    | WsArtifactUpdatedEvent
    | WsErrorEvent
    | WsConnectedEvent
): string {
  return JSON.stringify(event);
}

/**
 * Parse a WebSocket message JSON string
 * Returns null if parsing fails
 */
export function parseEvent(message: string): unknown | null {
  try {
    return JSON.parse(message);
  } catch {
    return null;
  }
}
