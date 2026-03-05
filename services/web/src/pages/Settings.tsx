import { useAuthStore } from '../stores/authStore';

export function Settings() {
  const { user, logout } = useAuthStore();

  return (
    <div className="p-4 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Settings</h2>
        <p className="text-sm text-ag-textMuted">Manage your account and preferences</p>
      </div>

      <div className="space-y-4">
        {/* Account Section */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            Account
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-ag-border">
              <span className="text-sm text-ag-textMuted">Email</span>
              <span className="text-sm text-white font-mono">{user?.email}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-ag-border">
              <span className="text-sm text-ag-textMuted">User ID</span>
              <span className="text-sm text-white font-mono">{user?.id?.slice(0, 8)}...</span>
            </div>
          </div>
        </div>

        {/* API Keys Section */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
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
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
            API Keys
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2">
              <div>
                <p className="text-sm text-white">Antigravity API Key</p>
                <p className="text-xs text-ag-textMuted">Used for agent orchestration</p>
              </div>
              <span className="text-xs bg-ag-success/10 text-ag-success px-2 py-1 rounded border border-ag-success/20">
                Configured
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div>
                <p className="text-sm text-white">Google Cloud Project</p>
                <p className="text-xs text-ag-textMuted">For container deployment</p>
              </div>
              <span className="text-xs bg-ag-success/10 text-ag-success px-2 py-1 rounded border border-ag-success/20">
                Configured
              </span>
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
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
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
            Preferences
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-white">Push Notifications</p>
                <p className="text-xs text-ag-textMuted">Get notified when agents need approval</p>
              </div>
              <button className="w-10 h-5 rounded-full bg-ag-accent relative cursor-pointer">
                <div className="absolute right-1 top-1 w-3 h-3 bg-gray-900 rounded-full" />
              </button>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-white">Default Region</p>
                <p className="text-xs text-ag-textMuted">For new instances</p>
              </div>
              <span className="text-sm font-mono text-ag-text">us-central1</span>
            </div>
          </div>
        </div>

        {/* Version & Logout */}
        <div className="space-y-3 pt-4">
          <div className="text-center">
            <p className="text-xs text-ag-textMuted font-mono">Orbit by Antigravity v0.1.0</p>
          </div>
          <button
            onClick={logout}
            className="w-full py-3 rounded-xl border border-ag-error/30 text-ag-error font-medium text-sm hover:bg-ag-error/10 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
