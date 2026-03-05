import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { api } from '../lib/api';

export function Artifacts() {
  const { data, isLoading } = useQuery({
    queryKey: ['artifacts', 'pending'],
    queryFn: () => api.getPendingArtifacts(),
  });

  const artifacts = data?.artifacts || [];

  return (
    <div className="p-4 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Artifacts</h2>
        <p className="text-sm text-ag-textMuted">Review queue ({artifacts.length} pending)</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-ag-border" />
                <div className="flex-1">
                  <div className="h-4 bg-ag-border rounded w-32 mb-2" />
                  <div className="h-3 bg-ag-border rounded w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : artifacts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-ag-surface border border-ag-border flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-ag-success"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">All clear!</h3>
          <p className="text-ag-textMuted">No artifacts awaiting review</p>
        </div>
      ) : (
        <div className="space-y-4">
          {artifacts.map((artifact) => (
            <Link
              key={artifact.id}
              to={`/artifacts/${artifact.id}`}
              className="card block hover:bg-ag-surface/80 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div
                  className={clsx(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    artifact.type === 'PLAN' && 'bg-ag-warning/10 text-ag-warning',
                    artifact.type === 'DIFF' && 'bg-ag-accent/10 text-ag-accent',
                    artifact.type === 'SCREENSHOT' && 'bg-purple-500/10 text-purple-400',
                    artifact.type === 'LOG' && 'bg-ag-textMuted/10 text-ag-textMuted'
                  )}
                >
                  <ArtifactIcon type={artifact.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {artifact.agent?.name || 'Unknown Agent'}
                    </h3>
                    <span className="text-[10px] font-mono text-ag-warning bg-ag-warning/10 px-2 py-0.5 rounded border border-ag-warning/20 flex-shrink-0">
                      PENDING
                    </span>
                  </div>
                  <p className="text-xs text-ag-textMuted font-mono mt-1">
                    {artifact.type} • {new Date(artifact.createdAt).toLocaleTimeString()}
                  </p>
                  {artifact.agent?.instance && (
                    <p className="text-xs text-ag-textMuted mt-1">
                      on {artifact.agent.instance.name}
                    </p>
                  )}
                </div>
                <svg
                  className="w-4 h-4 text-ag-textMuted flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function ArtifactIcon({ type }: { type: string }) {
  switch (type) {
    case 'PLAN':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
          />
        </svg>
      );
    case 'DIFF':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
          />
        </svg>
      );
    case 'SCREENSHOT':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      );
  }
}
