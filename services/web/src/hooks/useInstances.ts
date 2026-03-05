import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { toast } from '../components/Toast';

export function useInstances() {
  return useQuery({
    queryKey: ['instances'],
    queryFn: () => api.getInstances(),
    select: (data) => data.instances,
  });
}

export function useInstance(id: string) {
  return useQuery({
    queryKey: ['instances', id],
    queryFn: () => api.getInstance(id),
    select: (data) => data.instance,
    enabled: !!id,
  });
}

export function useCreateInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; region?: string }) => api.createInstance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      toast('Instance created successfully', 'success');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to create instance', 'error');
    },
  });
}

export function useDeleteInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.deleteInstance(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      toast('Instance deleted', 'success');
    },
    onError: (error: Error) => {
      toast(error.message || 'Failed to delete instance', 'error');
    },
  });
}
