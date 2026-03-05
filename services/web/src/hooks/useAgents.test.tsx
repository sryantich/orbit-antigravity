import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useAgents,
  useAgent,
  useCreateAgent,
  useApproveAgent,
  useRejectAgent,
  useStopAgent,
} from './useAgents';
import type { ReactNode } from 'react';

const mockGetAgents = vi.fn();
const mockGetAgent = vi.fn();
const mockCreateAgent = vi.fn();
const mockApproveAgent = vi.fn();
const mockRejectAgent = vi.fn();
const mockStopAgent = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getAgents: (filters?: unknown) => mockGetAgents(filters),
    getAgent: (id: string) => mockGetAgent(id),
    createAgent: (data: unknown) => mockCreateAgent(data),
    approveAgent: (id: string, artifactId?: string) => mockApproveAgent(id, artifactId),
    rejectAgent: (id: string, artifactId?: string, feedback?: string) =>
      mockRejectAgent(id, artifactId, feedback),
    stopAgent: (id: string) => mockStopAgent(id),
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

describe('useAgents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAgents.mockResolvedValue({
      agents: [
        { id: 'agent-1', name: 'Build Agent', status: 'RUNNING' },
        { id: 'agent-2', name: 'Test Agent', status: 'COMPLETED' },
      ],
    });
  });

  it('fetches agents', async () => {
    const { result } = renderHook(() => useAgents(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toHaveLength(2);
  });

  it('passes filters to API', async () => {
    const filters = { instanceId: 'inst-1', status: 'RUNNING' };

    renderHook(() => useAgents(filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGetAgents).toHaveBeenCalledWith(filters);
    });
  });
});

describe('useAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAgent.mockResolvedValue({
      agent: { id: 'agent-1', name: 'Build Agent', status: 'RUNNING' },
    });
  });

  it('fetches single agent by id', async () => {
    const { result } = renderHook(() => useAgent('agent-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.name).toBe('Build Agent');
  });

  it('does not fetch when id is empty', () => {
    const { result } = renderHook(() => useAgent(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(mockGetAgent).not.toHaveBeenCalled();
  });
});

describe('useCreateAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateAgent.mockResolvedValue({
      agent: { id: 'new-agent', name: 'New Agent', status: 'PENDING' },
    });
  });

  it('creates agent with correct data', async () => {
    const { result } = renderHook(() => useCreateAgent(), {
      wrapper: createWrapper(),
    });

    const agentData = {
      instanceId: 'inst-1',
      name: 'Build Feature',
      prompt: 'Create a login page',
      autoApprove: true,
    };

    result.current.mutate(agentData);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockCreateAgent).toHaveBeenCalledWith(agentData);
  });

  it('handles creation error', async () => {
    mockCreateAgent.mockRejectedValue(new Error('Failed'));

    const { result } = renderHook(() => useCreateAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      instanceId: 'inst-1',
      name: 'Test',
      prompt: 'Test',
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useApproveAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApproveAgent.mockResolvedValue({ success: true });
  });

  it('approves agent with artifact id', async () => {
    const { result } = renderHook(() => useApproveAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 'agent-1', artifactId: 'art-1' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockApproveAgent).toHaveBeenCalledWith('agent-1', 'art-1');
  });

  it('handles approval error', async () => {
    mockApproveAgent.mockRejectedValue(new Error('Failed'));

    const { result } = renderHook(() => useApproveAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 'agent-1' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useRejectAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRejectAgent.mockResolvedValue({ success: true });
  });

  it('rejects agent with feedback', async () => {
    const { result } = renderHook(() => useRejectAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      id: 'agent-1',
      artifactId: 'art-1',
      feedback: 'Please use different approach',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockRejectAgent).toHaveBeenCalledWith(
      'agent-1',
      'art-1',
      'Please use different approach'
    );
  });

  it('handles rejection error', async () => {
    mockRejectAgent.mockRejectedValue(new Error('Failed'));

    const { result } = renderHook(() => useRejectAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 'agent-1' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useStopAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStopAgent.mockResolvedValue({ success: true });
  });

  it('stops agent by id', async () => {
    const { result } = renderHook(() => useStopAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('agent-1');

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockStopAgent).toHaveBeenCalledWith('agent-1');
  });

  it('handles stop error', async () => {
    mockStopAgent.mockRejectedValue(new Error('Failed'));

    const { result } = renderHook(() => useStopAgent(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('agent-1');

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
