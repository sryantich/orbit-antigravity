import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { InstanceCard } from '../components/InstanceCard';
import { api } from '../lib/api';

export function Instances() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInstanceName, setNewInstanceName] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['instances'],
    queryFn: () => api.getInstances(),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => api.createInstance({ name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      setShowCreateModal(false);
      setNewInstanceName('');
    },
  });

  const instances = data?.instances || [];

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Instances</h2>
          <p className="text-sm text-ag-textMuted">Containerized environments</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-8 h-8 rounded-full bg-ag-surface border border-ag-border flex justify-center items-center text-ag-text hover:text-ag-accent transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-5 bg-ag-border rounded w-32 mb-2" />
              <div className="h-4 bg-ag-border rounded w-48 mb-3" />
              <div className="flex gap-2">
                <div className="h-6 bg-ag-border rounded w-24" />
                <div className="h-6 bg-ag-border rounded w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : instances.length === 0 ? (
        <>
          <div className="card border-dashed opacity-60 text-center py-8">
            <div className="w-10 h-10 rounded-full bg-ag-surface border border-ag-border mx-auto flex justify-center items-center mb-3">
              <svg
                className="w-5 h-5 text-ag-textMuted"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-300 mb-1">No instances</h3>
            <p className="text-xs text-ag-textMuted">Deploy a new headless workspace</p>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {instances.map((instance) => (
            <InstanceCard key={instance.id} instance={instance} />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-ag-surface border border-ag-border rounded-xl p-6 w-full max-w-md animate-slide-up">
            <h3 className="text-lg font-semibold text-white mb-4">New Instance</h3>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Instance Name
              </label>
              <input
                type="text"
                value={newInstanceName}
                onChange={(e) => setNewInstanceName(e.target.value)}
                placeholder="e.g., dev-env-alpha"
                className="input"
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button
                onClick={() => createMutation.mutate(newInstanceName)}
                disabled={!newInstanceName.trim() || createMutation.isPending}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {createMutation.isPending ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
