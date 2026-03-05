import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useInstances, useInstance, useCreateInstance, useDeleteInstance } from './useInstances';
import type { ReactNode } from 'react';

const mockGetInstances = vi.fn();
const mockGetInstance = vi.fn();
const mockCreateInstance = vi.fn();
const mockDeleteInstance = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getInstances: () => mockGetInstances(),
    getInstance: (id: string) => mockGetInstance(id),
    createInstance: (data: { name: string }) => mockCreateInstance(data),
    deleteInstance: (id: string) => mockDeleteInstance(id),
  },
}));

vi.mock('../components/Toast', () => ({
  toast: vi.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useInstances', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetInstances.mockResolvedValue({
      instances: [
        { id: 'inst-1', name: 'Dev', status: 'RUNNING' },
        { id: 'inst-2', name: 'Staging', status: 'STOPPED' },
      ],
    });
  });

  it('fetches and returns instances', async () => {
    const { result } = renderHook(() => useInstances(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data?.[0].name).toBe('Dev');
  });

  it('calls getInstances API', async () => {
    renderHook(() => useInstances(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetInstances).toHaveBeenCalled();
    });
  });
});

describe('useInstance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetInstance.mockResolvedValue({
      instance: { id: 'inst-1', name: 'Dev', status: 'RUNNING' },
    });
  });

  it('fetches single instance by id', async () => {
    const { result } = renderHook(() => useInstance('inst-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.name).toBe('Dev');
  });

  it('does not fetch when id is empty', () => {
    const { result } = renderHook(() => useInstance(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(mockGetInstance).not.toHaveBeenCalled();
  });
});

describe('useCreateInstance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateInstance.mockResolvedValue({
      instance: { id: 'new-inst', name: 'New', status: 'PROVISIONING' },
    });
  });

  it('creates instance and returns mutation result', async () => {
    const { result } = renderHook(() => useCreateInstance(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ name: 'New Instance' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockCreateInstance).toHaveBeenCalledWith({ name: 'New Instance' });
  });

  it('handles creation error', async () => {
    mockCreateInstance.mockRejectedValue(new Error('Creation failed'));

    const { result } = renderHook(() => useCreateInstance(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ name: 'Failed Instance' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useDeleteInstance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteInstance.mockResolvedValue({ success: true });
  });

  it('deletes instance', async () => {
    const { result } = renderHook(() => useDeleteInstance(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('inst-1');

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockDeleteInstance).toHaveBeenCalledWith('inst-1');
  });

  it('handles deletion error', async () => {
    mockDeleteInstance.mockRejectedValue(new Error('Deletion failed'));

    const { result } = renderHook(() => useDeleteInstance(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('inst-1');

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
