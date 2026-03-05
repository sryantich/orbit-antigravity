import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from './ConfirmDialog';

// Mock dialog methods not supported in test environment
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  });
});

describe('ConfirmDialog', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onConfirm: vi.fn(),
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
  };

  it('renders when open', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
  });

  it('calls onConfirm when confirm button is clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...defaultProps} onConfirm={onConfirm} />);

    fireEvent.click(screen.getByText('Confirm'));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when cancel button is clicked', () => {
    const onClose = vi.fn();
    render(<ConfirmDialog {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders custom button labels', () => {
    render(<ConfirmDialog {...defaultProps} confirmLabel="Delete" cancelLabel="Keep" />);

    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Keep')).toBeInTheDocument();
  });

  it('renders danger variant', () => {
    render(<ConfirmDialog {...defaultProps} variant="danger" />);

    expect(screen.getByText('Confirm')).toHaveClass('bg-red-500');
  });

  it('renders warning variant', () => {
    render(<ConfirmDialog {...defaultProps} variant="warning" />);

    expect(screen.getByText('Confirm')).toHaveClass('bg-yellow-500');
  });

  it('shows loading state', () => {
    render(<ConfirmDialog {...defaultProps} isLoading />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    // When loading, the confirm button shows "Loading..." not "Confirm"
    expect(screen.getByText('Loading...').closest('button')).toBeDisabled();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });

  it('renders message as ReactNode', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        message={
          <div>
            <p>This action cannot be undone.</p>
            <p data-testid="warning">All data will be lost.</p>
          </div>
        }
      />
    );

    expect(screen.getByTestId('warning')).toBeInTheDocument();
  });
});
