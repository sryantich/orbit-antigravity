import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { toast } from '../components/Toast';

interface AgentFilters {
  instanceId?: string;
  status?: string;
}

export function useAgents(filters?: AgentFilters) {
  return useQuery({
    queryKey: ['agents', filters],
    queryFn: () => api.getAgents(filters),
    select: (data) => data.agents,
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ['agents', id],
    queryFn: () => api.getAgent(id),
    select: (data) => data.agent,
    enabled: !!id,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      instanceId: string;
      name: string;
      prompt: string;
      context?: any;
      autoApprove?: boolean;
    }) => api.createAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      toast('Agent dispatched successfully', 'success');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to dispatch agent', 'error');
    },
  });
}

export function useApproveAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, artifactId }: { id: string; artifactId?: string }) =>
      api.approveAgent(id, artifactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['artifacts'] });
      toast('Artifact approved', 'success');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to approve artifact', 'error');
    },
  });
}

export function useRejectAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      artifactId,
      feedback,
    }: {
      id: string;
      artifactId?: string;
      feedback?: string;
    }) => api.rejectAgent(id, artifactId, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['artifacts'] });
      toast('Artifact rejected', 'info');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to reject artifact', 'error');
    },
  });
}

export function useStopAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.stopAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      toast('Agent stopped', 'info');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to stop agent', 'error');
    },
  });
}
