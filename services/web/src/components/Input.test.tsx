import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from './Input';

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Email" name="email" />);

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('renders required indicator', () => {
    render(<Input label="Email" name="email" required />);

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = vi.fn();
    render(<Input name="email" onChange={handleChange} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'test@example.com' },
    });

    expect(handleChange).toHaveBeenCalled();
  });

  it('displays error message', () => {
    render(<Input name="email" error="Invalid email address" />);

    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('displays hint message', () => {
    render(<Input name="email" hint="We'll never share your email" />);

    expect(screen.getByText("We'll never share your email")).toBeInTheDocument();
  });

  it('prefers error over hint', () => {
    render(<Input name="email" error="Invalid email" hint="We'll never share your email" />);

    expect(screen.getByText('Invalid email')).toBeInTheDocument();
    expect(screen.queryByText("We'll never share your email")).not.toBeInTheDocument();
  });

  it('applies error styling', () => {
    render(<Input name="email" error="Error" />);

    expect(screen.getByRole('textbox')).toHaveClass('border-red-500');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Input name="email" disabled />);

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('renders placeholder', () => {
    render(<Input name="email" placeholder="Enter your email" />);

    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
  });
});
