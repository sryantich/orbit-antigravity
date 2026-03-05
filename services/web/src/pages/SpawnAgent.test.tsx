import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { SpawnAgent } from './SpawnAgent';

const mockGetInstances = vi.fn();
const mockCreateAgent = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getInstances: () => mockGetInstances(),
    createAgent: (data: unknown) => mockCreateAgent(data),
  },
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
}

function renderWithProviders() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={['/spawn']}>
        <Routes>
          <Route path="/spawn" element={<SpawnAgent />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SpawnAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetInstances.mockResolvedValue({
      instances: [
        {
          id: 'inst-1',
          name: 'Dev Environment',
          status: 'RUNNING',
          region: 'us-central1',
        },
        {
          id: 'inst-2',
          name: 'Staging',
          status: 'STOPPED',
          region: 'us-east1',
        },
      ],
    });
    mockCreateAgent.mockResolvedValue({ agent: { id: 'new-agent' } });
  });

  it('renders deploy agent title', () => {
    renderWithProviders();
    expect(screen.getByText('Deploy Agent')).toBeInTheDocument();
  });

  it('shows target instance label', () => {
    renderWithProviders();
    expect(screen.getByText('Target Instance')).toBeInTheDocument();
  });

  it('only shows running instances in dropdown', async () => {
    renderWithProviders();

    // Wait for the running instance to appear in dropdown
    await waitFor(() => {
      expect(screen.getByText(/Dev Environment/)).toBeInTheDocument();
    });

    const options = screen.getAllByRole('option');
    expect(options.length).toBe(2); // "Select an instance..." + 1 running
    expect(screen.queryByText(/Staging/)).not.toBeInTheDocument(); // Stopped instance
  });

  it('shows warning when no running instances', async () => {
    mockGetInstances.mockResolvedValue({
      instances: [{ id: 'inst-1', name: 'Stopped', status: 'STOPPED', region: 'us-east1' }],
    });

    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText('No running instances. Create one first.')).toBeInTheDocument();
    });
  });

  it('has task name input', () => {
    renderWithProviders();
    expect(screen.getByText('Task Name (optional)')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., Auth Module Refactor')).toBeInTheDocument();
  });

  it('has directive/prompt textarea', () => {
    renderWithProviders();
    expect(screen.getByText('Directive / Prompt')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(
        'e.g., Build a new API endpoint for user profile image uploads to Cloud Storage...'
      )
    ).toBeInTheDocument();
  });

  it('has auto-approve toggle', () => {
    renderWithProviders();
    expect(screen.getByText('Auto-Approve Safe Actions')).toBeInTheDocument();
  });

  it('dispatch button is disabled when no instance selected', async () => {
    renderWithProviders();

    await waitFor(() => {
      const button = screen.getByText('Dispatch Agent');
      expect(button.closest('button')).toBeDisabled();
    });
  });

  it('dispatch button is disabled when prompt is empty', async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'inst-1' } });

    const button = screen.getByText('Dispatch Agent');
    expect(button.closest('button')).toBeDisabled();
  });

  it('dispatch button is enabled when instance and prompt are provided', async () => {
    renderWithProviders();

    // Wait for instances to load
    await waitFor(() => {
      expect(screen.getByText(/Dev Environment/)).toBeInTheDocument();
    });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'inst-1' } });

    const promptInput = screen.getByPlaceholderText(
      'e.g., Build a new API endpoint for user profile image uploads to Cloud Storage...'
    );
    fireEvent.change(promptInput, { target: { value: 'Build a feature' } });

    await waitFor(() => {
      const button = screen.getByText('Dispatch Agent');
      expect(button.closest('button')).not.toBeDisabled();
    });
  });

  it('shows selected instance name in subtitle', async () => {
    renderWithProviders();

    // Wait for instances to load
    await waitFor(() => {
      expect(screen.getByText(/Dev Environment/)).toBeInTheDocument();
    });

    expect(screen.getByText('Target: Select instance')).toBeInTheDocument();

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'inst-1' } });

    await waitFor(() => {
      expect(screen.getByText('Target: Dev Environment')).toBeInTheDocument();
    });
  });

  it('shows Gemini Pro badge', () => {
    renderWithProviders();
    expect(screen.getByText('Gemini Pro')).toBeInTheDocument();
  });

  it('has back button', () => {
    renderWithProviders();
    const buttons = document.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('toggle switches auto-approve state', () => {
    renderWithProviders();

    const toggleButton = screen
      .getByText('Auto-Approve Safe Actions')
      .parentElement?.querySelector('button');
    expect(toggleButton).toBeInTheDocument();

    // Should start as enabled (has bg-ag-accent)
    expect(toggleButton?.className).toContain('bg-ag-accent');

    fireEvent.click(toggleButton!);

    // Should now be disabled (has bg-ag-border)
    expect(toggleButton?.className).toContain('bg-ag-border');
  });
});
