import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('renders running status correctly', () => {
    render(<StatusBadge status="RUNNING" />);
    expect(screen.getByText('Running')).toBeInTheDocument();
  });

  it('renders awaiting approval status correctly', () => {
    render(<StatusBadge status="AWAITING_APPROVAL" />);
    expect(screen.getByText('Awaiting Approval')).toBeInTheDocument();
  });

  it('renders error status correctly', () => {
    render(<StatusBadge status="ERROR" />);
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('renders with small size', () => {
    render(<StatusBadge status="RUNNING" size="sm" />);
    // Small size uses 'px-2 py-0.5' instead of 'px-2.5 py-1'
    const badge = screen.getByText('Running').closest('span');
    expect(badge).toHaveClass('py-0.5');
  });

  it('applies correct styling for different statuses', () => {
    const { rerender } = render(<StatusBadge status="RUNNING" />);
    // The outer span contains the text color class
    const runningBadge = screen.getByText('Running').closest('span');
    expect(runningBadge?.className).toContain('text-green-400');

    rerender(<StatusBadge status="ERROR" />);
    const errorBadge = screen.getByText('Error').closest('span');
    expect(errorBadge?.className).toContain('text-red-400');

    rerender(<StatusBadge status="PENDING" />);
    const pendingBadge = screen.getByText('Pending').closest('span');
    expect(pendingBadge?.className).toContain('text-blue-400');
  });
});
