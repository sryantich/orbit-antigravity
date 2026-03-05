import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Avatar, AvatarGroup } from './Avatar';

describe('Avatar', () => {
  it('renders with image', () => {
    render(<Avatar src="https://example.com/avatar.jpg" alt="User" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    expect(img).toHaveAttribute('alt', 'User');
  });

  it('renders initials when no image', () => {
    render(<Avatar name="John Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders single initial for single name', () => {
    render(<Avatar name="John" />);
    expect(screen.getByText('J')).toBeInTheDocument();
  });

  it('limits initials to 2 characters', () => {
    render(<Avatar name="John Michael Doe" />);
    expect(screen.getByText('JM')).toBeInTheDocument();
  });

  it('renders question mark when no name or image', () => {
    render(<Avatar />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('applies size classes', () => {
    const { container, rerender } = render(<Avatar name="Test" size="xs" />);
    expect(container.firstChild).toHaveClass('h-6', 'w-6');

    rerender(<Avatar name="Test" size="xl" />);
    expect(container.firstChild).toHaveClass('h-16', 'w-16');
  });

  it('applies custom className', () => {
    const { container } = render(<Avatar name="Test" className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('uses name for alt when alt not provided', () => {
    render(<Avatar src="test.jpg" name="John Doe" />);
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'John Doe');
  });

  it('generates consistent color from name', () => {
    const { container: container1 } = render(<Avatar name="John" />);
    const { container: container2 } = render(<Avatar name="John" />);

    const color1 = container1.querySelector('[class*="bg-"]')?.className;
    const color2 = container2.querySelector('[class*="bg-"]')?.className;

    expect(color1).toBe(color2);
  });
});

describe('AvatarGroup', () => {
  it('renders multiple avatars', () => {
    render(
      <AvatarGroup>
        <Avatar name="User 1" />
        <Avatar name="User 2" />
        <Avatar name="User 3" />
      </AvatarGroup>
    );

    expect(screen.getByText('U1')).toBeInTheDocument();
    expect(screen.getByText('U2')).toBeInTheDocument();
    expect(screen.getByText('U3')).toBeInTheDocument();
  });

  it('limits visible avatars with max prop', () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="User 1" />
        <Avatar name="User 2" />
        <Avatar name="User 3" />
        <Avatar name="User 4" />
      </AvatarGroup>
    );

    expect(screen.getByText('U1')).toBeInTheDocument();
    expect(screen.getByText('U2')).toBeInTheDocument();
    expect(screen.queryByText('U3')).not.toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('shows remaining count', () => {
    render(
      <AvatarGroup max={1}>
        <Avatar name="A" />
        <Avatar name="B" />
        <Avatar name="C" />
      </AvatarGroup>
    );

    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('renders all avatars when max is not set', () => {
    render(
      <AvatarGroup>
        <Avatar name="A" />
        <Avatar name="B" />
        <Avatar name="C" />
      </AvatarGroup>
    );

    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });
});
