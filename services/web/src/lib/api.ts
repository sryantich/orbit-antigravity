const API_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(
      error.code || 'UNKNOWN',
      error.error || error.message || 'Request failed',
      response.status
    );
  }

  return response.json();
}

export const api = {
  // Instances
  getInstances: () => request<{ instances: any[] }>('/instances'),
  createInstance: (data: { name: string; region?: string }) =>
    request<{ instance: any }>('/instances', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getInstance: (id: string) => request<{ instance: any }>(`/instances/${id}`),
  deleteInstance: (id: string) =>
    request<{ success: boolean }>(`/instances/${id}`, { method: 'DELETE' }),

  // Agents
  getAgents: (params?: { instanceId?: string; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return request<{ agents: any[] }>(`/agents?${query}`);
  },
  createAgent: (data: {
    instanceId: string;
    name: string;
    prompt: string;
    context?: any;
    autoApprove?: boolean;
  }) =>
    request<{ agent: any }>('/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAgent: (id: string) => request<{ agent: any }>(`/agents/${id}`),
  approveAgent: (id: string, artifactId?: string) =>
    request<{ success: boolean }>(`/agents/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ artifactId }),
    }),
  rejectAgent: (id: string, artifactId?: string, feedback?: string) =>
    request<{ success: boolean }>(`/agents/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ artifactId, feedback }),
    }),
  stopAgent: (id: string) =>
    request<{ success: boolean }>(`/agents/${id}/stop`, {
      method: 'POST',
    }),

  // Artifacts
  getArtifacts: (params?: {
    agentId?: string;
    type?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params || {}).map(([k, v]) => [k, String(v)]))
    );
    return request<{ data: any[]; total: number; hasMore: boolean }>(`/artifacts?${query}`);
  },
  getArtifact: (id: string) => request<{ artifact: any }>(`/artifacts/${id}`),
  getPendingArtifacts: () => request<{ artifacts: any[] }>('/artifacts/pending'),
};
