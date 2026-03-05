import '@testing-library/jest-dom/vitest';
import { vi, beforeEach } from 'vitest';

// Mock environment variables
vi.stubEnv('VITE_API_URL', 'http://localhost:4000');
vi.stubEnv('VITE_WS_URL', 'ws://localhost:4000/ws');
vi.stubEnv('VITE_KEYCLOAK_URL', 'http://localhost:8080');
vi.stubEnv('VITE_KEYCLOAK_REALM', 'orbit');
vi.stubEnv('VITE_KEYCLOAK_CLIENT_ID', 'orbit-web');

// Mock WebSocket
class MockWebSocket {
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: ((error: Error) => void) | null = null;
  readyState = 1; // OPEN

  send = vi.fn();
  close = vi.fn();
}

vi.stubGlobal('WebSocket', MockWebSocket);

// Mock fetch
global.fetch = vi.fn();

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

// Reset mocks between tests
beforeEach(() => {
  vi.clearAllMocks();
});
