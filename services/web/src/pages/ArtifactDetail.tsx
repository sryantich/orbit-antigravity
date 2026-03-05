import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArtifactViewer } from '../components/ArtifactViewer';
import { api } from '../lib/api';

export function ArtifactDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['artifact', id],
    queryFn: () => api.getArtifact(id!),
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: () => api.approveAgent(data!.artifact.agentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['artifacts'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      navigate('/');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => api.rejectAgent(data!.artifact.agentId, id, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['artifacts'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      navigate('/');
    },
  });

  const artifact = data?.artifact;

  if (isLoading) {
    return (
      <div className="p-4 animate-fade-in">
        <div className="h-8 bg-ag-border rounded w-32 mb-6" />
        <div className="card animate-pulse">
          <div className="h-6 bg-ag-border rounded w-48 mb-4" />
          <div className="space-y-2">
            <div className="h-4 bg-ag-border rounded w-full" />
            <div className="h-4 bg-ag-border rounded w-3/4" />
            <div className="h-4 bg-ag-border rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!artifact) {
    return (
      <div className="p-4 text-center py-12">
        <p className="text-ag-textMuted">Artifact not found</p>
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-ag-surface transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">Review Artifact</h2>
          <p className="text-xs text-ag-textMuted font-mono">{artifact.agent?.name}</p>
        </div>
      </div>

      <div className="card mb-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-ag-border">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-ag-textMuted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            </svg>
            <span className="text-sm font-mono text-white">{artifact.type}</span>
          </div>
          <span className="text-xs bg-ag-border px-2 py-1 rounded text-ag-text">
            {artifact.status}
          </span>
        </div>

        {/* Content */}
        <div className="max-h-[50vh] overflow-auto">
          <ArtifactViewer artifact={artifact} />
        </div>
      </div>

      {/* Actions */}
      {artifact.status === 'PENDING' && (
        <div className="flex gap-3">
          <button
            onClick={() => setShowRejectModal(true)}
            className="btn-secondary flex-1 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            Reject
          </button>
          <button
            onClick={() => approveMutation.mutate()}
            disabled={approveMutation.isPending}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {approveMutation.isPending ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Syncing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Approve
              </>
            )}
          </button>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-ag-surface border border-ag-border rounded-xl p-6 w-full max-w-md animate-slide-up">
            <h3 className="text-lg font-semibold text-white mb-4">Reject Artifact</h3>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Feedback (optional)
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Explain why you're rejecting this..."
                rows={3}
                className="input resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowRejectModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button
                onClick={() => rejectMutation.mutate()}
                disabled={rejectMutation.isPending}
                className="btn-primary flex-1 bg-ag-error hover:bg-ag-error/80"
              >
                {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
