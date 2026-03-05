type Status =
  | 'PROVISIONING'
  | 'RUNNING'
  | 'STOPPED'
  | 'ERROR'
  | 'PENDING'
  | 'AWAITING_APPROVAL'
  | 'COMPLETED'
  | 'FAILED'
  | 'APPROVED'
  | 'REJECTED';

interface StatusBadgeProps {
  status: Status;
  size?: 'sm' | 'md';
}

const statusStyles: Record<Status, string> = {
  PROVISIONING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  RUNNING: 'bg-green-500/20 text-green-400 border-green-500/30',
  STOPPED: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  ERROR: 'bg-red-500/20 text-red-400 border-red-500/30',
  PENDING: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  AWAITING_APPROVAL: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
  FAILED: 'bg-red-500/20 text-red-400 border-red-500/30',
  APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
  REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const statusLabels: Record<Status, string> = {
  PROVISIONING: 'Provisioning',
  RUNNING: 'Running',
  STOPPED: 'Stopped',
  ERROR: 'Error',
  PENDING: 'Pending',
  AWAITING_APPROVAL: 'Awaiting Approval',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${statusStyles[status]} ${sizeClasses}`}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          status === 'RUNNING' || status === 'PROVISIONING' ? 'animate-pulse' : ''
        } ${
          status === 'RUNNING' || status === 'COMPLETED' || status === 'APPROVED'
            ? 'bg-green-400'
            : status === 'ERROR' || status === 'FAILED' || status === 'REJECTED'
              ? 'bg-red-400'
              : status === 'AWAITING_APPROVAL'
                ? 'bg-orange-400'
                : status === 'PROVISIONING' || status === 'PENDING'
                  ? 'bg-yellow-400'
                  : 'bg-gray-400'
        }`}
      />
      {statusLabels[status]}
    </span>
  );
}
