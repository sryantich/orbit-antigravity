import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-6 text-8xl font-bold text-ag-accent/20">404</div>
      <h1 className="mb-2 text-2xl font-bold text-ag-text">Page Not Found</h1>
      <p className="mb-8 max-w-md text-ag-muted">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex gap-4">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-ag-accent px-4 py-2 text-sm font-medium text-ag-bg transition-colors hover:bg-ag-accent/80"
        >
          Go to Dashboard
        </Link>
        <Link
          to="/instances"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-ag-border bg-ag-surface px-4 py-2 text-sm font-medium text-ag-text transition-colors hover:bg-ag-border"
        >
          View Instances
        </Link>
      </div>
    </div>
  );
}
