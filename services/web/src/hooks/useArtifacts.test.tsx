import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useArtifacts, useArtifact, usePendingArtifacts } from './useArtifacts';
import type { ReactNode } from 'react';

const mockGetArtifacts = vi.fn();
const mockGetArtifact = vi.fn();
const mockGetPendingArtifacts = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getArtifacts: (filters?: unknown) => mockGetArtifacts(filters),
    getArtifact: (id: string) => mockGetArtifact(id),
    getPendingArtifacts: () => mockGetPendingArtifacts(),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useArtifacts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetArtifacts.mockResolvedValue({
      data: [
        { id: 'art-1', type: 'PLAN', status: 'PENDING' },
        { id: 'art-2', type: 'DIFF', status: 'APPROVED' },
      ],
      total: 2,
    });
  });

  it('fetches artifacts', async () => {
    const { result } = renderHook(() => useArtifacts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.data).toHaveLength(2);
  });

  it('passes filters to API', async () => {
    const filters = { agentId: 'agent-1', status: 'PENDING' };

    renderHook(() => useArtifacts(filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetArtifacts).toHaveBeenCalledWith(filters);
    });
  });

  it('handles pagination filters', async () => {
    const filters = { page: 2, pageSize: 10 };

    renderHook(() => useArtifacts(filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetArtifacts).toHaveBeenCalledWith(filters);
    });
  });
});

describe('useArtifact', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetArtifact.mockResolvedValue({
      artifact: { id: 'art-1', type: 'PLAN', status: 'PENDING', content: {} },
    });
  });

  it('fetches single artifact by id', async () => {
    const { result } = renderHook(() => useArtifact('art-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.type).toBe('PLAN');
  });

  it('does not fetch when id is empty', () => {
    const { result } = renderHook(() => useArtifact(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(mockGetArtifact).not.toHaveBeenCalled();
  });

  it('calls API with correct id', async () => {
    renderHook(() => useArtifact('art-123'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetArtifact).toHaveBeenCalledWith('art-123');
    });
  });
});

describe('usePendingArtifacts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPendingArtifacts.mockResolvedValue({
      artifacts: [
        { id: 'art-1', type: 'PLAN', status: 'PENDING' },
        { id: 'art-2', type: 'DIFF', status: 'PENDING' },
      ],
    });
  });

  it('fetches pending artifacts', async () => {
    const { result } = renderHook(() => usePendingArtifacts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toHaveLength(2);
  });

  it('returns artifacts array from response', async () => {
    const { result } = renderHook(() => usePendingArtifacts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.[0].id).toBe('art-1');
  });
});
