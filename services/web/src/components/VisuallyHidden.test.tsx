import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('renders children', () => {
    render(<VisuallyHidden>Hidden text</VisuallyHidden>);
    expect(screen.getByText('Hidden text')).toBeInTheDocument();
  });

  it('uses span by default', () => {
    render(<VisuallyHidden>Content</VisuallyHidden>);
    const element = screen.getByText('Content');
    expect(element.tagName).toBe('SPAN');
  });

  it('can render as different element', () => {
    render(<VisuallyHidden as="div">Content</VisuallyHidden>);
    const element = screen.getByText('Content');
    expect(element.tagName).toBe('DIV');
  });

  it('applies visually hidden styles', () => {
    render(<VisuallyHidden>Content</VisuallyHidden>);
    const element = screen.getByText('Content');

    expect(element).toHaveStyle({
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
  });

  it('can render as heading', () => {
    render(<VisuallyHidden as="h1">Title</VisuallyHidden>);
    const element = screen.getByText('Title');
    expect(element.tagName).toBe('H1');
  });

  it('content is accessible to screen readers', () => {
    render(
      <button>
        <VisuallyHidden>Close dialog</VisuallyHidden>X
      </button>
    );
    expect(screen.getByText('Close dialog')).toBeInTheDocument();
  });
});
