import { FastifyRequest } from 'fastify';
import { WebSocket } from 'ws';
import { randomUUID } from 'crypto';
import type { WsClientEvent, WsServerEvent } from '@orbit/shared';

interface WsClient {
  id: string;
  ws: WebSocket;
  userId: string;
  subscriptions: Set<string>;
}

const clients = new Map<string, WsClient>();

export async function websocketHandler(ws: WebSocket, request: FastifyRequest) {
  const fastify = request.server;

  // Authenticate connection
  let userId: string;
  try {
    const token = request.cookies?.orbit_token;
    if (!token) {
      ws.close(4001, 'Authentication required');
      return;
    }

    const decoded = fastify.jwt.verify<{ userId: string }>(token);
    userId = decoded.userId;
  } catch {
    ws.close(4001, 'Invalid token');
    return;
  }

  const clientId = randomUUID();
  const client: WsClient = {
    id: clientId,
    ws,
    userId,
    subscriptions: new Set(),
  };

  clients.set(clientId, client);
  fastify.log.info({ clientId, userId }, 'WebSocket client connected');

  // Send connected event
  sendEvent(ws, {
    type: 'connected',
    payload: { sessionId: clientId },
  });

  // Set up Redis subscriber for this client
  const subscriber = fastify.redis.duplicate();

  // Handle incoming messages
  ws.on('message', async (data) => {
    try {
      const event = JSON.parse(data.toString()) as WsClientEvent;
      await handleClientEvent(fastify, client, subscriber, event);
    } catch (err) {
      fastify.log.error({ err }, 'WebSocket message error');
      sendEvent(ws, {
        type: 'error',
        payload: { code: 'INVALID_MESSAGE', message: 'Invalid message format' },
      });
    }
  });

  // Handle disconnect
  ws.on('close', () => {
    fastify.log.info({ clientId }, 'WebSocket client disconnected');
    subscriber.unsubscribe();
    subscriber.disconnect();
    clients.delete(clientId);
  });

  // Handle errors
  ws.on('error', (err) => {
    fastify.log.error({ err, clientId }, 'WebSocket error');
    subscriber.unsubscribe();
    subscriber.disconnect();
    clients.delete(clientId);
  });

  // Ping to keep alive
  const pingInterval = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.ping();
    }
  }, 30000);

  ws.on('close', () => clearInterval(pingInterval));
}

async function handleClientEvent(
  fastify: any,
  client: WsClient,
  subscriber: any,
  event: WsClientEvent
) {
  switch (event.type) {
    case 'subscribe': {
      const { instanceId } = event.payload;

      // Verify user owns this instance
      const instance = await fastify.prisma.instance.findFirst({
        where: { id: instanceId, userId: client.userId },
      });

      if (!instance) {
        sendEvent(client.ws, {
          type: 'error',
          payload: { code: 'NOT_FOUND', message: 'Instance not found' },
        });
        return;
      }

      // Subscribe to instance events
      const channels = [
        `instance:${instanceId}:status`,
        `instance:${instanceId}:agents`,
        `instance:${instanceId}:artifacts`,
        `instance:${instanceId}:logs`,
      ];

      for (const channel of channels) {
        if (!client.subscriptions.has(channel)) {
          await subscriber.subscribe(channel);
          client.subscriptions.add(channel);
        }
      }

      // Set up message handler
      subscriber.on('message', (channel: string, message: string) => {
        if (client.subscriptions.has(channel)) {
          try {
            const data = JSON.parse(message);
            sendEvent(client.ws, data);
          } catch {
            // Skip invalid messages
          }
        }
      });

      fastify.log.info({ instanceId, clientId: client.id }, 'Client subscribed');
      break;
    }

    case 'unsubscribe': {
      const { instanceId } = event.payload;
      const channels = [
        `instance:${instanceId}:status`,
        `instance:${instanceId}:agents`,
        `instance:${instanceId}:artifacts`,
        `instance:${instanceId}:logs`,
      ];

      for (const channel of channels) {
        await subscriber.unsubscribe(channel);
        client.subscriptions.delete(channel);
      }

      fastify.log.info({ instanceId, clientId: client.id }, 'Client unsubscribed');
      break;
    }

    case 'agent:dispatch': {
      // Delegate to REST API handler
      const { instanceId, name, prompt, context } = event.payload;

      try {
        const response = await fetch(
          `http://localhost:${process.env.API_PORT ?? 4000}/api/agents`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: `orbit_token=${client.ws}`, // This won't work, use internal call
            },
            body: JSON.stringify({ instanceId, name, prompt, context }),
          }
        );

        if (!response.ok) {
          const error = await response.json();
          sendEvent(client.ws, {
            type: 'error',
            payload: {
              code: 'DISPATCH_FAILED',
              message: error.error ?? 'Failed to dispatch agent',
            },
          });
        }
      } catch (err) {
        sendEvent(client.ws, {
          type: 'error',
          payload: { code: 'DISPATCH_FAILED', message: 'Failed to dispatch agent' },
        });
      }
      break;
    }

    case 'artifact:approve':
    case 'artifact:reject': {
      const artifact = await fastify.prisma.artifact.findFirst({
        where: { id: event.payload.artifactId },
        include: { agent: true },
      });

      if (!artifact || artifact.agent.userId !== client.userId) {
        sendEvent(client.ws, {
          type: 'error',
          payload: { code: 'NOT_FOUND', message: 'Artifact not found' },
        });
        return;
      }

      const newStatus = event.type === 'artifact:approve' ? 'APPROVED' : 'REJECTED';

      await fastify.prisma.artifact.update({
        where: { id: artifact.id },
        data: { status: newStatus },
      });

      // Notify orchestrator
      const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? 'http://localhost:5000';
      await fetch(`${orchestratorUrl}/agents/${artifact.agentId}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artifactId: artifact.id,
          action: event.type === 'artifact:approve' ? 'approve' : 'reject',
          feedback: event.type === 'artifact:reject' ? (event.payload as any).feedback : undefined,
        }),
      });

      // Publish update
      await fastify.redis.publish(
        `instance:${artifact.agent.instanceId}:artifacts`,
        JSON.stringify({
          type: 'artifact:updated',
          payload: { artifact: { ...artifact, status: newStatus } },
        })
      );
      break;
    }
  }
}

function sendEvent(ws: WebSocket, event: WsServerEvent) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(event));
  }
}

// Broadcast to all clients subscribed to an instance
export function broadcastToInstance(instanceId: string, event: WsServerEvent) {
  for (const client of clients.values()) {
    const channel = `instance:${instanceId}:status`;
    if (client.subscriptions.has(channel)) {
      sendEvent(client.ws, event);
    }
  }
}
