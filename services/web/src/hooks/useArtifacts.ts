import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

interface ArtifactFilters {
  agentId?: string;
  type?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export function useArtifacts(filters?: ArtifactFilters) {
  return useQuery({
    queryKey: ['artifacts', filters],
    queryFn: () => api.getArtifacts(filters),
  });
}

export function useArtifact(id: string) {
  return useQuery({
    queryKey: ['artifacts', id],
    queryFn: () => api.getArtifact(id),
    select: (data) => data.artifact,
    enabled: !!id,
  });
}

export function usePendingArtifacts() {
  return useQuery({
    queryKey: ['artifacts', 'pending'],
    queryFn: () => api.getPendingArtifacts(),
    select: (data) => data.artifacts,
    refetchInterval: 10000, // Poll every 10 seconds for new pending artifacts
  });
}
