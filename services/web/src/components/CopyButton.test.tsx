import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CopyButton } from './CopyButton';

describe('CopyButton', () => {
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      writable: true,
      configurable: true,
    });
  });

  it('renders with default label', () => {
    render(<CopyButton text="test" />);
    expect(screen.getByText('Copy')).toBeInTheDocument();
  });

  it('renders with custom label', () => {
    render(<CopyButton text="test" label="Copy Code" />);
    expect(screen.getByText('Copy Code')).toBeInTheDocument();
  });

  it('calls clipboard writeText when clicked', () => {
    render(<CopyButton text="copied text" />);
    fireEvent.click(screen.getByRole('button'));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('copied text');
  });

  it('has correct initial aria-label', () => {
    render(<CopyButton text="test" label="Copy" successLabel="Copied!" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Copy');
  });

  it('applies custom className', () => {
    render(<CopyButton text="test" className="custom-class" />);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  it('renders svg icon', () => {
    render(<CopyButton text="test" />);
    const button = screen.getByRole('button');
    const svg = button.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass('h-3.5', 'w-3.5');
  });

  it('has correct base classes', () => {
    render(<CopyButton text="test" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('inline-flex');
    expect(button).toHaveClass('items-center');
    expect(button).toHaveClass('rounded-md');
  });

  it('renders button element', () => {
    render(<CopyButton text="test" />);
    const button = screen.getByRole('button');
    expect(button.tagName).toBe('BUTTON');
  });

  it('renders label text alongside icon', () => {
    render(<CopyButton text="test" label="Copy This" />);
    const button = screen.getByRole('button');
    expect(button).toHaveTextContent('Copy This');
    expect(button.querySelector('svg')).toBeInTheDocument();
  });
});
