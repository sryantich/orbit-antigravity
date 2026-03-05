import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import type { Agent, AgentStatus } from '@orbit/shared';

interface AgentCardProps {
  agent: Agent & {
    artifacts?: Array<{ id: string; status: string }>;
  };
}

const statusConfig: Record<AgentStatus, { label: string; color: string; pulse?: boolean }> = {
  PENDING: {
    label: 'PENDING',
    color: 'text-ag-textMuted bg-ag-textMuted/10 border-ag-textMuted/20',
  },
  RUNNING: {
    label: 'RUNNING',
    color: 'text-ag-success bg-ag-success/10 border-ag-success/20',
    pulse: true,
  },
  AWAITING_APPROVAL: {
    label: 'AWAITING APPROVAL',
    color: 'text-ag-warning bg-ag-warning/10 border-ag-warning/20',
  },
  COMPLETED: { label: 'COMPLETED', color: 'text-ag-success bg-ag-success/10 border-ag-success/20' },
  FAILED: { label: 'FAILED', color: 'text-ag-error bg-ag-error/10 border-ag-error/20' },
};

export function AgentCard({ agent }: AgentCardProps) {
  const status = statusConfig[agent.status];
  const pendingArtifact = agent.artifacts?.find((a) => a.status === 'PENDING');

  return (
    <div className="card animate-fade-in">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#1e1e1e] border border-ag-border flex items-center justify-center">
            {agent.status === 'RUNNING' ? (
              <svg
                className="w-4 h-4 text-ag-success"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4 text-ag-accent"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                />
              </svg>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
            <p className="text-xs text-ag-textMuted font-mono">
              Agent-{agent.id.slice(0, 4).toUpperCase()}
            </p>
          </div>
        </div>
        <span
          className={clsx(
            'flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono border',
            status.color
          )}
        >
          {status.pulse && <span className="w-2 h-2 rounded-full bg-current animate-pulse-ring" />}
          {!status.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
          {status.label}
        </span>
      </div>

      <p className="text-sm text-ag-text mb-4 line-clamp-2">
        {agent.prompt.slice(0, 100)}
        {agent.prompt.length > 100 ? '...' : ''}
      </p>

      {pendingArtifact && (
        <div className="bg-[#1e1e1e] rounded-lg p-3 border border-ag-border mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-ag-textMuted font-mono flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Plan Artifact
            </span>
            <Link
              to={`/artifacts/${pendingArtifact.id}`}
              className="text-ag-accent text-xs hover:underline"
            >
              Review →
            </Link>
          </div>
          <div className="w-full bg-ag-border rounded-full h-1.5 mb-1">
            <div className="bg-ag-warning h-1.5 rounded-full" style={{ width: '25%' }} />
          </div>
          <p className="text-[10px] text-ag-textMuted text-right">Awaiting review</p>
        </div>
      )}

      {agent.status === 'RUNNING' && !pendingArtifact && (
        <div className="flex items-center gap-2 text-xs font-mono text-ag-textMuted bg-[#1e1e1e] p-2 rounded border border-ag-border">
          <svg
            className="w-3 h-3 text-ag-accent"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="truncate">Executing task...</span>
        </div>
      )}
    </div>
  );
}
