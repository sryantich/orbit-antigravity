import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ArtifactDetail } from './ArtifactDetail';

const mockGetArtifact = vi.fn();
const mockApproveAgent = vi.fn();
const mockRejectAgent = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getArtifact: (id: string) => mockGetArtifact(id),
    approveAgent: (agentId: string, artifactId?: string) => mockApproveAgent(agentId, artifactId),
    rejectAgent: (agentId: string, artifactId?: string, feedback?: string) =>
      mockRejectAgent(agentId, artifactId, feedback),
  },
}));

vi.mock('../components/ArtifactViewer', () => ({
  ArtifactViewer: ({ artifact }: { artifact: { type: string } }) => (
    <div data-testid="artifact-viewer">Viewing: {artifact.type}</div>
  ),
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
}

function renderWithProviders(artifactId: string) {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[`/artifacts/${artifactId}`]}>
        <Routes>
          <Route path="/artifacts/:id" element={<ArtifactDetail />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ArtifactDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetArtifact.mockResolvedValue({
      artifact: {
        id: 'art-1',
        type: 'DIFF',
        status: 'PENDING',
        content: { changes: [] },
        agentId: 'agent-1',
        agent: {
          id: 'agent-1',
          name: 'Test Agent',
        },
      },
    });
    mockApproveAgent.mockResolvedValue({ success: true });
    mockRejectAgent.mockResolvedValue({ success: true });
  });

  it('renders artifact detail title', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Review Artifact')).toBeInTheDocument();
    });
  });

  it('shows loading skeleton initially', () => {
    renderWithProviders('art-1');
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('displays artifact type', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('DIFF')).toBeInTheDocument();
    });
  });

  it('displays artifact status', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('PENDING')).toBeInTheDocument();
    });
  });

  it('displays agent name', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Test Agent')).toBeInTheDocument();
    });
  });

  it('renders artifact viewer', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByTestId('artifact-viewer')).toBeInTheDocument();
    });
  });

  it('shows approve and reject buttons for pending artifacts', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Approve')).toBeInTheDocument();
      expect(screen.getByText('Reject')).toBeInTheDocument();
    });
  });

  it('hides action buttons for non-pending artifacts', async () => {
    mockGetArtifact.mockResolvedValue({
      artifact: {
        id: 'art-1',
        type: 'DIFF',
        status: 'APPROVED',
        content: { changes: [] },
        agentId: 'agent-1',
        agent: { id: 'agent-1', name: 'Test Agent' },
      },
    });

    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('APPROVED')).toBeInTheDocument();
    });

    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
    expect(screen.queryByText('Reject')).not.toBeInTheDocument();
  });

  it('opens reject modal when clicking reject', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Reject')).toBeInTheDocument();
    });

    const rejectButton = screen.getByText('Reject');
    fireEvent.click(rejectButton);

    expect(screen.getByText('Reject Artifact')).toBeInTheDocument();
    expect(screen.getByText('Feedback (optional)')).toBeInTheDocument();
  });

  it('closes reject modal when clicking cancel', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Reject')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Reject'));
    expect(screen.getByText('Reject Artifact')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cancel'));

    await waitFor(() => {
      expect(screen.queryByText('Reject Artifact')).not.toBeInTheDocument();
    });
  });

  it('shows not found message for non-existent artifact', async () => {
    mockGetArtifact.mockResolvedValue({ artifact: null });
    renderWithProviders('non-existent');

    await waitFor(() => {
      expect(screen.getByText('Artifact not found')).toBeInTheDocument();
    });
  });

  it('has back button', async () => {
    renderWithProviders('art-1');

    await waitFor(() => {
      expect(screen.getByText('Review Artifact')).toBeInTheDocument();
    });

    const backButton = document.querySelector('button');
    expect(backButton).toBeInTheDocument();
  });
});
