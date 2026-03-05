import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Alert, Banner } from './Alert';

describe('Alert', () => {
  it('renders children', () => {
    render(<Alert>Alert message</Alert>);
    expect(screen.getByText('Alert message')).toBeInTheDocument();
  });

  it('has role alert', () => {
    render(<Alert>Message</Alert>);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(<Alert title="Alert Title">Message</Alert>);
    expect(screen.getByText('Alert Title')).toBeInTheDocument();
  });

  it('renders close button when onClose is provided', () => {
    const onClose = vi.fn();
    render(<Alert onClose={onClose}>Message</Alert>);

    const closeButton = screen.getByLabelText('Dismiss alert');
    expect(closeButton).toBeInTheDocument();

    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render close button when onClose is not provided', () => {
    render(<Alert>Message</Alert>);
    expect(screen.queryByLabelText('Dismiss alert')).not.toBeInTheDocument();
  });

  it('applies variant classes', () => {
    const { container, rerender } = render(<Alert variant="success">Success</Alert>);
    expect(container.firstChild).toHaveClass('text-green-400');

    rerender(<Alert variant="error">Error</Alert>);
    expect(container.firstChild).toHaveClass('text-red-400');

    rerender(<Alert variant="warning">Warning</Alert>);
    expect(container.firstChild).toHaveClass('text-yellow-400');

    rerender(<Alert variant="info">Info</Alert>);
    expect(container.firstChild).toHaveClass('text-blue-400');
  });

  it('renders custom icon', () => {
    render(<Alert icon={<span data-testid="custom-icon">🔥</span>}>Message</Alert>);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Alert className="custom-class">Message</Alert>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('Banner', () => {
  it('renders children', () => {
    render(<Banner>Banner message</Banner>);
    expect(screen.getByText('Banner message')).toBeInTheDocument();
  });

  it('has role banner', () => {
    render(<Banner>Message</Banner>);
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(<Banner action={<button>Action</button>}>Message</Banner>);
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('renders close button when onClose is provided', () => {
    const onClose = vi.fn();
    render(<Banner onClose={onClose}>Message</Banner>);

    const closeButton = screen.getByLabelText('Dismiss banner');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('applies variant classes', () => {
    const { container, rerender } = render(<Banner variant="success">Success</Banner>);
    expect(container.firstChild).toHaveClass('bg-green-500');

    rerender(<Banner variant="error">Error</Banner>);
    expect(container.firstChild).toHaveClass('bg-red-500');
  });

  it('applies custom className', () => {
    const { container } = render(<Banner className="custom-class">Message</Banner>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
