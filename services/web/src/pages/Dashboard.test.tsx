import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Dashboard } from './Dashboard';

// Mock the API
vi.mock('../lib/api', () => ({
  api: {
    getAgents: vi.fn().mockResolvedValue({
      agents: [
        {
          id: 'agent-1',
          name: 'Test Agent',
          prompt: 'Build a web application with React',
          status: 'RUNNING',
          instanceId: 'inst-1',
          userId: 'user-1',
          instance: { id: 'inst-1', name: 'Test Instance' },
          artifacts: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    }),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

function renderWithProviders(component: React.ReactNode) {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
}

describe('Dashboard', () => {
  it('renders dashboard title', () => {
    renderWithProviders(<Dashboard />);

    expect(screen.getByText('Agent Manager')).toBeInTheDocument();
  });

  it('displays task button', () => {
    renderWithProviders(<Dashboard />);

    expect(screen.getByText('Task')).toBeInTheDocument();
  });
});
