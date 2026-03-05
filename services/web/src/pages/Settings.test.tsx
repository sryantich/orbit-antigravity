import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Settings } from './Settings';
import { useAuthStore } from '../stores/authStore';

// Mock the auth store
vi.mock('../stores/authStore', () => ({
  useAuthStore: vi.fn(),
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

describe('Settings', () => {
  beforeEach(() => {
    vi.mocked(useAuthStore).mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      logout: vi.fn(),
      isAuthenticated: true,
      token: 'mock-token',
      setAuth: vi.fn(),
      clearAuth: vi.fn(),
    });
  });

  it('renders settings page', () => {
    renderWithProviders(<Settings />);

    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('displays user profile section', () => {
    renderWithProviders(<Settings />);

    // Should have the Account section
    expect(screen.getByText('Account')).toBeInTheDocument();
  });
});
