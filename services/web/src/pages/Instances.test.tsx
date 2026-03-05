import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Instances } from './Instances';

const mockGetInstances = vi.fn();
const mockCreateInstance = vi.fn();

vi.mock('../lib/api', () => ({
  api: {
    getInstances: () => mockGetInstances(),
    createInstance: (data: { name: string }) => mockCreateInstance(data),
  },
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
}

function renderWithProviders(component: React.ReactNode, queryClient = createQueryClient()) {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  );
}

describe('Instances', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetInstances.mockResolvedValue({
      instances: [
        {
          id: 'inst-1',
          name: 'Dev Environment',
          status: 'RUNNING',
          region: 'us-central1',
          agents: [],
        },
        {
          id: 'inst-2',
          name: 'Staging',
          status: 'STOPPED',
          region: 'us-east1',
          agents: [],
        },
      ],
    });
    mockCreateInstance.mockResolvedValue({ instance: { id: 'new-inst', name: 'New Instance' } });
  });

  it('renders instances title', () => {
    renderWithProviders(<Instances />);
    expect(screen.getByText('Instances')).toBeInTheDocument();
    expect(screen.getByText('Containerized environments')).toBeInTheDocument();
  });

  it('shows loading skeleton initially', () => {
    renderWithProviders(<Instances />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('displays instances after loading', async () => {
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('Dev Environment')).toBeInTheDocument();
    });

    expect(screen.getByText('Staging')).toBeInTheDocument();
  });

  it('shows empty state when no instances', async () => {
    mockGetInstances.mockResolvedValue({ instances: [] });
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('No instances')).toBeInTheDocument();
    });

    expect(screen.getByText('Deploy a new headless workspace')).toBeInTheDocument();
  });

  it('opens create modal when clicking create button', async () => {
    mockGetInstances.mockResolvedValue({ instances: [] });
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('No instances')).toBeInTheDocument();
    });

    const createButton = document.querySelector('button');
    fireEvent.click(createButton!);

    expect(screen.getByText('New Instance')).toBeInTheDocument();
    expect(screen.getByText('Instance Name')).toBeInTheDocument();
  });

  it('closes modal when clicking cancel', async () => {
    mockGetInstances.mockResolvedValue({ instances: [] });
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('No instances')).toBeInTheDocument();
    });

    const createButton = document.querySelector('button');
    fireEvent.click(createButton!);

    expect(screen.getByText('New Instance')).toBeInTheDocument();

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByText('New Instance')).not.toBeInTheDocument();
    });
  });

  it('disables create button when name is empty', async () => {
    mockGetInstances.mockResolvedValue({ instances: [] });
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('No instances')).toBeInTheDocument();
    });

    const createButton = document.querySelector('button');
    fireEvent.click(createButton!);

    const submitButton = screen.getByText('Create');
    expect(submitButton).toBeDisabled();
  });

  it('enables create button when name is entered', async () => {
    mockGetInstances.mockResolvedValue({ instances: [] });
    renderWithProviders(<Instances />);

    await waitFor(() => {
      expect(screen.getByText('No instances')).toBeInTheDocument();
    });

    const createButton = document.querySelector('button');
    fireEvent.click(createButton!);

    const input = screen.getByPlaceholderText('e.g., dev-env-alpha');
    fireEvent.change(input, { target: { value: 'My Instance' } });

    const submitButton = screen.getByText('Create');
    expect(submitButton).not.toBeDisabled();
  });
});
