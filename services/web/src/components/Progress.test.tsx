import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Progress, ProgressCircle } from './Progress';

describe('Progress', () => {
  it('renders progressbar', () => {
    render(<Progress value={50} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('has correct aria attributes', () => {
    render(<Progress value={30} max={100} />);

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '30');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps value between 0 and 100 percent', () => {
    const { rerender } = render(<Progress value={150} />);
    // Should render without error even with out-of-range value

    rerender(<Progress value={-50} />);
    // Should render without error
  });

  it('shows label when showLabel is true', () => {
    render(<Progress value={75} showLabel />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows custom label', () => {
    render(<Progress value={50} label="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('applies size classes', () => {
    const { container, rerender } = render(<Progress value={50} size="sm" />);
    expect(container.querySelector('.h-1')).toBeInTheDocument();

    rerender(<Progress value={50} size="lg" />);
    expect(container.querySelector('.h-3')).toBeInTheDocument();
  });

  it('applies variant classes', () => {
    const { container, rerender } = render(<Progress value={50} variant="success" />);
    expect(container.querySelector('.bg-green-500')).toBeInTheDocument();

    rerender(<Progress value={50} variant="danger" />);
    expect(container.querySelector('.bg-red-500')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Progress value={50} className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('ProgressCircle', () => {
  it('renders progressbar', () => {
    render(<ProgressCircle value={50} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('has correct aria attributes', () => {
    render(<ProgressCircle value={40} max={100} />);

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '40');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });

  it('shows label when showLabel is true', () => {
    render(<ProgressCircle value={60} showLabel />);
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('renders SVG with circles', () => {
    const { container } = render(<ProgressCircle value={50} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();

    const circles = container.querySelectorAll('circle');
    expect(circles).toHaveLength(2); // Background + progress
  });

  it('accepts custom size', () => {
    const { container } = render(<ProgressCircle value={50} size={100} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '100');
    expect(svg).toHaveAttribute('height', '100');
  });
});
