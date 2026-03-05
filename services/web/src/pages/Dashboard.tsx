import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AgentCard } from '../components/AgentCard';
import { api } from '../lib/api';

export function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => api.getAgents(),
  });

  const agents = data?.agents || [];
  const activeAgents = agents.filter((a) => ['RUNNING', 'AWAITING_APPROVAL'].includes(a.status));

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Agent Manager</h2>
          <p className="text-sm text-ag-textMuted">
            Orchestrating {activeAgents.length} active task{activeAgents.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/spawn" className="btn-primary flex items-center gap-1 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Task
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-ag-border" />
                <div className="flex-1">
                  <div className="h-4 bg-ag-border rounded w-32 mb-2" />
                  <div className="h-3 bg-ag-border rounded w-24" />
                </div>
              </div>
              <div className="h-4 bg-ag-border rounded w-full mb-4" />
              <div className="h-12 bg-ag-border rounded" />
            </div>
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-ag-surface border border-ag-border flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-ag-textMuted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No active agents</h3>
          <p className="text-ag-textMuted mb-6">Deploy your first agent to get started</p>
          <Link to="/spawn" className="btn-primary inline-flex items-center gap-2">
            Deploy Agent
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  );
}
