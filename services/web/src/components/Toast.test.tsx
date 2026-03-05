import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ToastContainer, toast, useToastStore } from './Toast';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Reset store
    useToastStore.setState({ toasts: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('displays toast message', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Test message', 'info');
    });

    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('displays success toast with correct styling', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Success!', 'success');
    });

    expect(screen.getByRole('alert')).toHaveClass('bg-green-500/90');
  });

  it('displays error toast with correct styling', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Error occurred', 'error');
    });

    expect(screen.getByRole('alert')).toHaveClass('bg-red-500/90');
  });

  it('displays warning toast with correct styling', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Warning!', 'warning');
    });

    expect(screen.getByRole('alert')).toHaveClass('bg-yellow-500/90');
  });

  it('removes toast after duration', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Temporary message', 'info', 3000);
    });

    expect(screen.getByText('Temporary message')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByText('Temporary message')).not.toBeInTheDocument();
  });

  it('removes toast when dismiss button is clicked', () => {
    render(<ToastContainer />);

    act(() => {
      toast('Dismissable message', 'info');
    });

    const dismissButton = screen.getByLabelText('Dismiss');
    fireEvent.click(dismissButton);

    expect(screen.queryByText('Dismissable message')).not.toBeInTheDocument();
  });

  it('can display multiple toasts', () => {
    render(<ToastContainer />);

    act(() => {
      toast('First message', 'info');
      toast('Second message', 'success');
      toast('Third message', 'error');
    });

    expect(screen.getByText('First message')).toBeInTheDocument();
    expect(screen.getByText('Second message')).toBeInTheDocument();
    expect(screen.getByText('Third message')).toBeInTheDocument();
  });

  it('renders nothing when no toasts', () => {
    const { container } = render(<ToastContainer />);

    expect(container.firstChild).toBeNull();
  });
});
