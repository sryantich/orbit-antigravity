import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Switch } from './Switch';

describe('Switch', () => {
  it('renders as switch role', () => {
    render(<Switch checked={false} onChange={() => {}} />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('has correct aria-checked state', () => {
    const { rerender } = render(<Switch checked={false} onChange={() => {}} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');

    rerender(<Switch checked={true} onChange={() => {}} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('calls onChange when clicked', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} />);

    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('toggles value on click', () => {
    const onChange = vi.fn();
    render(<Switch checked={true} onChange={onChange} />);

    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('does not call onChange when disabled', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} disabled />);

    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Switch checked={false} onChange={() => {}} disabled />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });

  it('renders label', () => {
    render(
      <Switch checked={false} onChange={() => {}} label="Enable notifications" id="notifications" />
    );
    expect(screen.getByText('Enable notifications')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(
      <Switch
        checked={false}
        onChange={() => {}}
        description="You will receive email notifications"
        id="notifications"
      />
    );
    expect(screen.getByText('You will receive email notifications')).toBeInTheDocument();
  });

  it('toggles on Space key', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} />);

    fireEvent.keyDown(screen.getByRole('switch'), { key: ' ' });
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('toggles on Enter key', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} />);

    fireEvent.keyDown(screen.getByRole('switch'), { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('applies size classes', () => {
    const { container, rerender } = render(
      <Switch checked={false} onChange={() => {}} size="sm" />
    );
    expect(container.querySelector('.h-5.w-9')).toBeInTheDocument();

    rerender(<Switch checked={false} onChange={() => {}} size="lg" />);
    expect(container.querySelector('.h-7.w-14')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <Switch checked={false} onChange={() => {}} className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
