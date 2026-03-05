import { vi } from 'vitest';

// Mock Docker client
vi.mock('../src/docker', () => ({
  createDockerClient: vi.fn(() => ({
    ping: vi.fn().mockResolvedValue({}),
    listContainers: vi.fn().mockResolvedValue([]),
    getContainer: vi.fn(),
    createContainer: vi.fn(),
    pull: vi.fn(),
  })),
}));
