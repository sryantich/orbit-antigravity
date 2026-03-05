import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('renders checkbox input', () => {
    render(<Checkbox />);
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Checkbox label="Accept terms" />);
    expect(screen.getByText('Accept terms')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(<Checkbox description="Please read the terms carefully" />);
    expect(screen.getByText('Please read the terms carefully')).toBeInTheDocument();
  });

  it('calls onChange when clicked', () => {
    const onChange = vi.fn();
    render(<Checkbox onChange={onChange} />);

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('is checked when checked prop is true', () => {
    render(<Checkbox checked readOnly />);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Checkbox disabled />);
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('renders error message', () => {
    render(<Checkbox label="Accept terms" error="This field is required" />);
    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('has aria-invalid when error is present', () => {
    render(<Checkbox error="Error" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('applies size classes', () => {
    const { container, rerender } = render(<Checkbox size="sm" />);
    expect(container.querySelector('.h-4.w-4')).toBeInTheDocument();

    rerender(<Checkbox size="lg" />);
    expect(container.querySelector('.h-6.w-6')).toBeInTheDocument();
  });

  it('label is clickable', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Click me" onChange={onChange} />);

    fireEvent.click(screen.getByText('Click me'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    const { container } = render(<Checkbox className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
