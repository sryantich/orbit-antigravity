import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Card, CardHeader, CardContent, CardFooter } from './Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('renders as div by default', () => {
    const { container } = render(<Card>Content</Card>);
    expect(container.firstChild?.nodeName).toBe('DIV');
  });

  it('renders as button when onClick is provided', () => {
    const onClick = vi.fn();
    const { container } = render(<Card onClick={onClick}>Content</Card>);
    expect(container.firstChild?.nodeName).toBe('BUTTON');
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Card onClick={onClick}>Clickable</Card>);

    fireEvent.click(screen.getByText('Clickable'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('applies padding classes', () => {
    const { container, rerender } = render(<Card padding="sm">Content</Card>);
    expect(container.firstChild).toHaveClass('p-3');

    rerender(<Card padding="lg">Content</Card>);
    expect(container.firstChild).toHaveClass('p-6');

    rerender(<Card padding="none">Content</Card>);
    expect(container.firstChild).not.toHaveClass('p-3');
    expect(container.firstChild).not.toHaveClass('p-4');
  });

  it('applies hover styles when hover is true', () => {
    const { container } = render(<Card hover>Content</Card>);
    expect(container.firstChild).toHaveClass('hover:border-ag-accent/50');
  });

  it('applies custom className', () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('CardHeader', () => {
  it('renders children', () => {
    render(<CardHeader>Header Title</CardHeader>);
    expect(screen.getByText('Header Title')).toBeInTheDocument();
  });

  it('renders action', () => {
    render(<CardHeader action={<button>Action</button>}>Header</CardHeader>);
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<CardHeader className="custom-class">Header</CardHeader>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Body content</CardContent>);
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<CardContent className="custom-class">Content</CardContent>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('CardFooter', () => {
  it('renders children', () => {
    render(
      <CardFooter>
        <button>Cancel</button>
        <button>Save</button>
      </CardFooter>
    );
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <CardFooter className="custom-class">
        <button>Action</button>
      </CardFooter>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
