import { clsx } from 'clsx';
import type { Instance, InstanceStatus } from '@orbit/shared';

interface InstanceCardProps {
  instance: Instance;
  onClick?: () => void;
}

const statusConfig: Record<InstanceStatus, { label: string; color: string; borderColor: string }> =
  {
    PROVISIONING: {
      label: 'Provisioning',
      color: 'text-ag-warning',
      borderColor: 'border-ag-warning/30',
    },
    RUNNING: { label: 'Active', color: 'text-ag-success', borderColor: 'border-ag-success/30' },
    STOPPED: { label: 'Stopped', color: 'text-ag-textMuted', borderColor: 'border-ag-border' },
    ERROR: { label: 'Error', color: 'text-ag-error', borderColor: 'border-ag-error/30' },
  };

export function InstanceCard({ instance, onClick }: InstanceCardProps) {
  const status = statusConfig[instance.status];

  return (
    <button
      onClick={onClick}
      className={clsx(
        'card w-full text-left relative overflow-hidden hover:bg-ag-surface/80 transition-colors',
        status.borderColor
      )}
    >
      {/* Status indicator bar */}
      <div
        className={clsx('absolute top-0 left-0 w-1 h-full', status.color.replace('text-', 'bg-'))}
      />

      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold text-white font-mono">{instance.name}</h3>
        <span
          className={clsx(
            'text-[10px] px-2 py-0.5 rounded-full border',
            status.color,
            status.borderColor,
            status.color.replace('text-', 'bg-') + '/10'
          )}
        >
          {status.label}
        </span>
      </div>

      <p className="text-xs text-ag-textMuted mb-3">Google Cloud Run • {instance.region}</p>

      <div className="flex gap-2">
        <span className="text-[10px] bg-[#1e1e1e] border border-ag-border px-2 py-1 rounded text-ag-text flex items-center gap-1">
          <svg className="w-3 h-3 text-[#2496ed]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.82 17.64c-.294 0-.58-.032-.857-.094l.38-1.63a2.22 2.22 0 0 0 2.59-1.78l.636-2.74a3.91 3.91 0 0 1 3.03-2.96V7.5c-.83-.44-1.63-1.18-1.63-2.5 0-1.66 1.34-3 3-3s3 1.34 3 3c0 1.32-.8 2.06-1.63 2.5v.94a3.9 3.9 0 0 1 3.03 2.96l.64 2.74a2.22 2.22 0 0 0 2.59 1.78l.38 1.63c-1.86.43-3.73-.52-4.34-2.16l-.64-2.74a2.27 2.27 0 0 0-2.22-1.76h-1.57a2.27 2.27 0 0 0-2.22 1.76l-.64 2.74c-.61 1.64-2.48 2.59-4.34 2.16a3.92 3.92 0 0 1-.49-.11z" />
          </svg>
          ag-remote:latest
        </span>
        {instance.status === 'RUNNING' && (
          <span className="text-[10px] bg-[#1e1e1e] border border-ag-border px-2 py-1 rounded text-ag-text flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
              />
            </svg>
            MCP Active
          </span>
        )}
      </div>
    </button>
  );
}
