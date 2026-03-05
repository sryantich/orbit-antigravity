import { useEffect, useRef, useCallback } from 'react';
import { useAgentStore } from '../stores/agentStore';
import type { WsServerEvent, WsClientEvent } from '@orbit/shared';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws';
const RECONNECT_DELAY = 3000;

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number>();
  const { updateInstance, updateAgent, addArtifact, updateArtifact, selectedInstanceId } =
    useAgentStore();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');

      // Subscribe to selected instance if any
      if (selectedInstanceId) {
        send({ type: 'subscribe', payload: { instanceId: selectedInstanceId } });
      }
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WsServerEvent;
        handleMessage(data);
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected, reconnecting...');
      reconnectTimeoutRef.current = window.setTimeout(connect, RECONNECT_DELAY);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
      ws.close();
    };
  }, [selectedInstanceId]);

  const handleMessage = useCallback(
    (event: WsServerEvent) => {
      switch (event.type) {
        case 'connected':
          console.log('Session ID:', event.payload.sessionId);
          break;

        case 'instance:status':
          updateInstance(event.payload.instanceId, {
            status: event.payload.status as any,
            containerId: event.payload.containerId,
          });
          break;

        case 'agent:status':
          updateAgent(event.payload.agentId, {
            status: event.payload.status as any,
          });
          break;

        case 'agent:log':
          // Could emit to a toast or log panel
          console.log(`[${event.payload.level}] ${event.payload.message}`);
          break;

        case 'artifact:created':
          addArtifact(event.payload.artifact as any);
          break;

        case 'artifact:updated':
          updateArtifact(event.payload.artifact.id, event.payload.artifact as any);
          break;

        case 'error':
          console.error('WebSocket error:', event.payload.message);
          break;
      }
    },
    [updateInstance, updateAgent, addArtifact, updateArtifact]
  );

  const send = useCallback((event: WsClientEvent) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(event));
    }
  }, []);

  const subscribe = useCallback(
    (instanceId: string) => {
      send({ type: 'subscribe', payload: { instanceId } });
    },
    [send]
  );

  const unsubscribe = useCallback(
    (instanceId: string) => {
      send({ type: 'unsubscribe', payload: { instanceId } });
    },
    [send]
  );

  const approveArtifact = useCallback(
    (artifactId: string) => {
      send({ type: 'artifact:approve', payload: { artifactId } });
    },
    [send]
  );

  const rejectArtifact = useCallback(
    (artifactId: string, feedback?: string) => {
      send({ type: 'artifact:reject', payload: { artifactId, feedback } });
    },
    [send]
  );

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      wsRef.current?.close();
    };
  }, [connect]);

  return {
    subscribe,
    unsubscribe,
    approveArtifact,
    rejectArtifact,
    send,
  };
}
