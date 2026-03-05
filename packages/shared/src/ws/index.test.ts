import { describe, it, expect } from 'vitest';
import { isClientEvent, isServerEvent } from './index';

describe('WebSocket event type guards', () => {
  describe('isClientEvent', () => {
    it('returns true for subscribe event', () => {
      expect(isClientEvent({ type: 'subscribe', payload: { instanceId: 'inst-1' } })).toBe(true);
    });

    it('returns true for unsubscribe event', () => {
      expect(isClientEvent({ type: 'unsubscribe', payload: { instanceId: 'inst-1' } })).toBe(true);
    });

    it('returns true for agent:dispatch event', () => {
      expect(
        isClientEvent({
          type: 'agent:dispatch',
          payload: { instanceId: 'inst-1', name: 'Agent', prompt: 'Do something' },
        })
      ).toBe(true);
    });

    it('returns true for artifact:approve event', () => {
      expect(isClientEvent({ type: 'artifact:approve', payload: { artifactId: 'art-1' } })).toBe(
        true
      );
    });

    it('returns true for artifact:reject event', () => {
      expect(
        isClientEvent({ type: 'artifact:reject', payload: { artifactId: 'art-1', feedback: 'No' } })
      ).toBe(true);
    });

    it('returns false for server events', () => {
      expect(isClientEvent({ type: 'instance:status', payload: {} })).toBe(false);
      expect(isClientEvent({ type: 'agent:status', payload: {} })).toBe(false);
      expect(isClientEvent({ type: 'error', payload: {} })).toBe(false);
    });

    it('returns false for unknown event types', () => {
      expect(isClientEvent({ type: 'unknown', payload: {} })).toBe(false);
      expect(isClientEvent({ type: 'random', payload: {} })).toBe(false);
    });

    it('returns false for null or undefined', () => {
      expect(isClientEvent(null)).toBe(false);
      expect(isClientEvent(undefined)).toBe(false);
    });

    it('returns false for non-objects', () => {
      expect(isClientEvent('string')).toBe(false);
      expect(isClientEvent(123)).toBe(false);
      expect(isClientEvent(true)).toBe(false);
      expect(isClientEvent([])).toBe(false);
    });

    it('returns false for objects without type property', () => {
      expect(isClientEvent({ payload: {} })).toBe(false);
      expect(isClientEvent({})).toBe(false);
    });
  });

  describe('isServerEvent', () => {
    it('returns true for instance:status event', () => {
      expect(
        isServerEvent({
          type: 'instance:status',
          payload: { instanceId: 'inst-1', status: 'RUNNING' },
        })
      ).toBe(true);
    });

    it('returns true for agent:status event', () => {
      expect(
        isServerEvent({ type: 'agent:status', payload: { agentId: 'agent-1', status: 'RUNNING' } })
      ).toBe(true);
    });

    it('returns true for agent:log event', () => {
      expect(
        isServerEvent({
          type: 'agent:log',
          payload: { agentId: 'agent-1', message: 'Log', level: 'info', timestamp: '2024-01-01' },
        })
      ).toBe(true);
    });

    it('returns true for artifact:created event', () => {
      expect(isServerEvent({ type: 'artifact:created', payload: { artifact: {} } })).toBe(true);
    });

    it('returns true for artifact:updated event', () => {
      expect(isServerEvent({ type: 'artifact:updated', payload: { artifact: {} } })).toBe(true);
    });

    it('returns true for error event', () => {
      expect(isServerEvent({ type: 'error', payload: { code: 'ERR', message: 'Error' } })).toBe(
        true
      );
    });

    it('returns true for connected event', () => {
      expect(isServerEvent({ type: 'connected', payload: { sessionId: 'sess-1' } })).toBe(true);
    });

    it('returns false for client events', () => {
      expect(isServerEvent({ type: 'subscribe', payload: {} })).toBe(false);
      expect(isServerEvent({ type: 'unsubscribe', payload: {} })).toBe(false);
      expect(isServerEvent({ type: 'agent:dispatch', payload: {} })).toBe(false);
      expect(isServerEvent({ type: 'artifact:approve', payload: {} })).toBe(false);
      expect(isServerEvent({ type: 'artifact:reject', payload: {} })).toBe(false);
    });

    it('returns false for unknown event types', () => {
      expect(isServerEvent({ type: 'unknown', payload: {} })).toBe(false);
    });

    it('returns false for null or undefined', () => {
      expect(isServerEvent(null)).toBe(false);
      expect(isServerEvent(undefined)).toBe(false);
    });

    it('returns false for non-objects', () => {
      expect(isServerEvent('string')).toBe(false);
      expect(isServerEvent(123)).toBe(false);
    });

    it('returns false for objects without type property', () => {
      expect(isServerEvent({ payload: {} })).toBe(false);
      expect(isServerEvent({})).toBe(false);
    });
  });
});
