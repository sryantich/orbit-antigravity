import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders textarea element', () => {
    render(<Textarea />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders with label', () => {
    render(<Textarea label="Description" name="desc" />);
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(<Textarea label="Bio" required />);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('displays error message', () => {
    render(<Textarea label="Notes" name="notes" error="Field is required" />);
    expect(screen.getByText('Field is required')).toBeInTheDocument();
  });

  it('displays hint text', () => {
    render(<Textarea label="Bio" name="bio" hint="Maximum 500 characters" />);
    expect(screen.getByText('Maximum 500 characters')).toBeInTheDocument();
  });

  it('shows error instead of hint when both provided', () => {
    render(<Textarea label="Bio" name="bio" error="Too long" hint="Maximum 500 characters" />);
    expect(screen.getByText('Too long')).toBeInTheDocument();
    expect(screen.queryByText('Maximum 500 characters')).not.toBeInTheDocument();
  });

  it('sets aria-invalid when error present', () => {
    render(<Textarea error="Invalid" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('sets aria-describedby for error', () => {
    render(<Textarea name="bio" error="Error message" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-describedby', 'bio-error');
  });

  it('sets aria-describedby for hint', () => {
    render(<Textarea name="bio" hint="Hint text" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-describedby', 'bio-hint');
  });

  it('handles value change', () => {
    const onChange = vi.fn();
    render(<Textarea onChange={onChange} />);

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello world' } });

    expect(onChange).toHaveBeenCalled();
  });

  it('can be disabled', () => {
    render(<Textarea disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('applies custom className', () => {
    render(<Textarea className="custom-class" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea.className).toContain('custom-class');
  });

  it('accepts placeholder text', () => {
    render(<Textarea placeholder="Enter description" />);
    expect(screen.getByPlaceholderText('Enter description')).toBeInTheDocument();
  });

  it('uses id prop for htmlFor when provided', () => {
    render(<Textarea label="Custom" id="custom-id" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('id', 'custom-id');
  });

  it('uses name as fallback id', () => {
    render(<Textarea label="Name" name="test-name" />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('id', 'test-name');
  });
});
