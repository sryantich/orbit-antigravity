import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Artifacts } from './Artifacts';

const mockGetPendingArtifacts = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getPendingArtifacts: () => mockGetPendingArtifacts(),
  },
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
}

function renderWithProviders(component: React.ReactNode) {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
}

describe('Artifacts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPendingArtifacts.mockResolvedValue({
      artifacts: [
        {
          id: 'art-1',
          type: 'PLAN',
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          agent: {
            id: 'agent-1',
            name: 'Test Agent',
            instance: { id: 'inst-1', name: 'Dev Instance' },
          },
        },
        {
          id: 'art-2',
          type: 'DIFF',
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          agent: {
            id: 'agent-2',
            name: 'Build Agent',
            instance: { id: 'inst-1', name: 'Dev Instance' },
          },
        },
      ],
    });
  });

  it('renders artifacts title', () => {
    renderWithProviders(<Artifacts />);
    expect(screen.getByText('Artifacts')).toBeInTheDocument();
  });

  it('shows loading skeleton initially', () => {
    renderWithProviders(<Artifacts />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('displays pending artifacts count', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      expect(screen.getByText('Review queue (2 pending)')).toBeInTheDocument();
    });
  });

  it('displays artifact cards after loading', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      expect(screen.getByText('Test Agent')).toBeInTheDocument();
    });

    expect(screen.getByText('Build Agent')).toBeInTheDocument();
  });

  it('shows artifact types', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      expect(screen.getByText(/PLAN/)).toBeInTheDocument();
      expect(screen.getByText(/DIFF/)).toBeInTheDocument();
    });
  });

  it('shows instance name for each artifact', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      const instanceTexts = screen.getAllByText(/on Dev Instance/);
      expect(instanceTexts.length).toBe(2);
    });
  });

  it('shows empty state when no pending artifacts', async () => {
    mockGetPendingArtifacts.mockResolvedValue({ artifacts: [] });
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      expect(screen.getByText('All clear!')).toBeInTheDocument();
    });

    expect(screen.getByText('No artifacts awaiting review')).toBeInTheDocument();
  });

  it('artifacts are clickable links', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      expect(screen.getByText('Test Agent')).toBeInTheDocument();
    });

    const links = document.querySelectorAll('a[href^="/artifacts/"]');
    expect(links.length).toBe(2);
  });

  it('shows PENDING badge for each artifact', async () => {
    renderWithProviders(<Artifacts />);

    await waitFor(() => {
      const pendingBadges = screen.getAllByText('PENDING');
      expect(pendingBadges.length).toBe(2);
    });
  });
});
