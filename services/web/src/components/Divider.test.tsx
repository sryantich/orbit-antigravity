import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Divider, DividerWithText } from './Divider';

describe('Divider', () => {
  it('renders horizontal divider by default', () => {
    render(<Divider />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('renders as hr element for horizontal', () => {
    const { container } = render(<Divider />);
    expect(container.querySelector('hr')).toBeInTheDocument();
  });

  it('renders vertical divider', () => {
    render(<Divider orientation="vertical" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('renders as div element for vertical', () => {
    const { container } = render(<Divider orientation="vertical" />);
    expect(container.querySelector('div')).toBeInTheDocument();
  });

  it('applies custom className to horizontal', () => {
    const { container } = render(<Divider className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies custom className to vertical', () => {
    const { container } = render(<Divider orientation="vertical" className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('DividerWithText', () => {
  it('renders text content', () => {
    render(<DividerWithText>OR</DividerWithText>);
    expect(screen.getByText('OR')).toBeInTheDocument();
  });

  it('renders with lines on both sides', () => {
    const { container } = render(<DividerWithText>Text</DividerWithText>);
    const lines = container.querySelectorAll('.border-t');
    expect(lines).toHaveLength(2);
  });

  it('applies custom className', () => {
    const { container } = render(<DividerWithText className="custom-class">Text</DividerWithText>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
