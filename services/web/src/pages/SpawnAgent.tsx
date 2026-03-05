import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';

export function SpawnAgent() {
  const navigate = useNavigate();
  const [selectedInstance, setSelectedInstance] = useState('');
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [autoApprove, setAutoApprove] = useState(true);

  const { data: instancesData } = useQuery({
    queryKey: ['instances'],
    queryFn: () => api.getInstances(),
  });

  const instances = instancesData?.instances?.filter((i) => i.status === 'RUNNING') || [];

  const dispatchMutation = useMutation({
    mutationFn: () =>
      api.createAgent({
        instanceId: selectedInstance,
        name: name || 'Untitled Task',
        prompt,
        autoApprove,
      }),
    onSuccess: () => {
      navigate('/');
    },
  });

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
          <h2 className="text-xl font-bold text-white">Deploy Agent</h2>
          <p className="text-xs text-ag-textMuted font-mono">
            Target: {instances.find((i) => i.id === selectedInstance)?.name || 'Select instance'}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Instance Selection */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
            Target Instance
          </label>
          <select
            value={selectedInstance}
            onChange={(e) => setSelectedInstance(e.target.value)}
            className="input"
          >
            <option value="">Select an instance...</option>
            {instances.map((instance) => (
              <option key={instance.id} value={instance.id}>
                {instance.name} ({instance.region})
              </option>
            ))}
          </select>
          {instances.length === 0 && (
            <p className="text-xs text-ag-warning mt-2">No running instances. Create one first.</p>
          )}
        </div>

        {/* Task Name */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
            Task Name (optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Auth Module Refactor"
            className="input"
          />
        </div>

        {/* Prompt Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
            Directive / Prompt
          </label>
          <div className="bg-ag-surface rounded-xl border border-ag-border overflow-hidden focus-within:border-ag-accent transition-colors">
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-transparent text-sm text-white p-3 focus:outline-none resize-none"
              placeholder="e.g., Build a new API endpoint for user profile image uploads to Cloud Storage..."
            />
            <div className="bg-[#1e1e1e] px-3 py-2 border-t border-ag-border flex justify-between items-center">
              <span className="text-[10px] text-ag-textMuted font-mono flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                  />
                </svg>
                Gemini Pro
              </span>
              <button className="text-ag-textMuted hover:text-white">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Approve Toggle */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-300 font-medium">Auto-Approve Safe Actions</span>
            <button
              onClick={() => setAutoApprove(!autoApprove)}
              className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${
                autoApprove ? 'bg-ag-accent' : 'bg-ag-border'
              }`}
            >
              <div
                className={`absolute top-1 w-3 h-3 bg-gray-900 rounded-full transition-all ${
                  autoApprove ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>
          <p className="text-[10px] text-ag-textMuted">
            Agent will not pause for approval on non-destructive shell commands and read operations.
          </p>
        </div>

        {/* Deploy Button */}
        <div className="pt-4">
          <button
            onClick={() => dispatchMutation.mutate()}
            disabled={!selectedInstance || !prompt.trim() || dispatchMutation.isPending}
            className="w-full py-3.5 rounded-xl bg-ag-accent text-gray-900 font-bold text-sm hover:bg-ag-accentHover transition-colors flex justify-center items-center gap-2 shadow-[0_0_15px_rgba(138,180,248,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {dispatchMutation.isPending ? (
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
                Initializing Agent...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Dispatch Agent
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
