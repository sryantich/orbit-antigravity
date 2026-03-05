import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout, ErrorBoundary, ToastContainer } from './components';
import {
  Dashboard,
  Instances,
  SpawnAgent,
  Artifacts,
  ArtifactDetail,
  Settings,
  NotFound,
} from './pages';
import { useAuthStore } from './stores/authStore';
import { useWebSocket } from './hooks/useWebSocket';
import { errorTracker, setupGlobalErrorHandlers } from './lib/errorTracking';
import { analytics } from './lib/analytics';

// Initialize error tracking and analytics
if (import.meta.env.PROD) {
  errorTracker.init(import.meta.env.VITE_ERROR_TRACKING_DSN);
  analytics.init(import.meta.env.VITE_ANALYTICS_KEY);
  setupGlobalErrorHandlers();
}

export function App() {
  const { checkAuth, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Initialize WebSocket connection
  useWebSocket();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ag-bg">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-ag-accent/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-ag-accent animate-spin" fill="none" viewBox="0 0 24 24">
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
          </div>
          <p className="text-ag-textMuted text-sm font-mono">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ag-bg p-4">
        <div className="max-w-md w-full space-y-8 text-center">
          <div>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-ag-surface border border-ag-border flex items-center justify-center">
              <svg
                className="w-8 h-8 text-ag-accent"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h1 className="mt-6 text-3xl font-bold text-white">Orbit</h1>
            <p className="mt-2 text-ag-textMuted">Mobile orchestration for Antigravity AI agents</p>
          </div>
          <a
            href="/api/auth/login"
            className="btn-primary w-full inline-flex items-center justify-center gap-2"
          >
            Sign in to continue
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/instances" element={<Instances />} />
          <Route path="/spawn" element={<SpawnAgent />} />
          <Route path="/artifacts" element={<Artifacts />} />
          <Route path="/artifacts/:id" element={<ArtifactDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
      <ToastContainer />
    </ErrorBoundary>
  );
}
