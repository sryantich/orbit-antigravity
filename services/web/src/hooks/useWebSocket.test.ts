import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWebSocket } from './useWebSocket';

const mockSend = vi.fn();
const mockClose = vi.fn();

// Mock WebSocket
class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  url: string;
  readyState: number = MockWebSocket.OPEN;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(url: string) {
    this.url = url;
  }

  send = mockSend;
  close = mockClose;
}

// Mock the agent store
vi.mock('../stores/agentStore', () => ({
  useAgentStore: () => ({
    updateInstance: vi.fn(),
    updateAgent: vi.fn(),
    addArtifact: vi.fn(),
    updateArtifact: vi.fn(),
    selectedInstanceId: null,
  }),
}));

describe('useWebSocket', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocket', MockWebSocket);
    mockSend.mockClear();
    mockClose.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should return WebSocket methods', () => {
    const { result } = renderHook(() => useWebSocket());

    expect(result.current.subscribe).toBeDefined();
    expect(result.current.unsubscribe).toBeDefined();
    expect(result.current.approveArtifact).toBeDefined();
    expect(result.current.rejectArtifact).toBeDefined();
    expect(result.current.send).toBeDefined();
  });

  it('should send subscribe message', () => {
    const { result } = renderHook(() => useWebSocket());

    act(() => {
      result.current.subscribe('instance-123');
    });

    expect(mockSend).toHaveBeenCalledWith(
      JSON.stringify({ type: 'subscribe', payload: { instanceId: 'instance-123' } })
    );
  });

  it('should clean up on unmount', () => {
    const { unmount } = renderHook(() => useWebSocket());

    unmount();

    expect(mockClose).toHaveBeenCalled();
  });
});
