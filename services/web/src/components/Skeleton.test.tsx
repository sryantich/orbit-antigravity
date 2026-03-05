import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton, CardSkeleton, ListSkeleton, PageSkeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders with default styling', () => {
    render(<Skeleton />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('animate-pulse');
    expect(skeleton).toHaveAttribute('aria-label', 'Loading...');
  });

  it('accepts custom className', () => {
    render(<Skeleton className="h-10 w-full" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('h-10', 'w-full');
  });
});

describe('CardSkeleton', () => {
  it('renders card skeleton structure', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelector('.rounded-lg')).toBeInTheDocument();
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });
});

describe('ListSkeleton', () => {
  it('renders default number of skeleton cards', () => {
    const { container } = render(<ListSkeleton />);
    expect(container.querySelectorAll('.rounded-lg').length).toBe(3);
  });

  it('renders specified number of skeleton cards', () => {
    const { container } = render(<ListSkeleton count={5} />);
    expect(container.querySelectorAll('.rounded-lg').length).toBe(5);
  });
});

describe('PageSkeleton', () => {
  it('renders page skeleton with header and list', () => {
    const { container } = render(<PageSkeleton />);
    // Should have header skeletons and list skeletons
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(5);
  });
});
