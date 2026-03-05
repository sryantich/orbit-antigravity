import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Radio, RadioGroup } from './Radio';

describe('Radio', () => {
  it('renders radio input', () => {
    render(<Radio name="test" value="a" />);
    expect(screen.getByRole('radio')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Radio name="test" value="a" label="Option A" />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(<Radio name="test" value="a" description="Description text" />);
    expect(screen.getByText('Description text')).toBeInTheDocument();
  });

  it('is checked when checked prop is true', () => {
    render(<Radio name="test" value="a" checked readOnly />);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Radio name="test" value="a" disabled />);
    expect(screen.getByRole('radio')).toBeDisabled();
  });

  it('applies size classes', () => {
    const { container, rerender } = render(<Radio name="test" value="a" size="sm" />);
    expect(container.querySelector('.h-4.w-4')).toBeInTheDocument();

    rerender(<Radio name="test" value="a" size="lg" />);
    expect(container.querySelector('.h-6.w-6')).toBeInTheDocument();
  });
});

describe('RadioGroup', () => {
  it('renders children', () => {
    render(
      <RadioGroup name="options" value="a" onChange={() => {}}>
        <Radio value="a" label="Option A" />
        <Radio value="b" label="Option B" />
      </RadioGroup>
    );

    expect(screen.getByText('Option A')).toBeInTheDocument();
    expect(screen.getByText('Option B')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(
      <RadioGroup name="options" value="a" onChange={() => {}} label="Select an option">
        <Radio value="a" label="Option A" />
      </RadioGroup>
    );

    expect(screen.getByText('Select an option')).toBeInTheDocument();
  });

  it('calls onChange when radio is selected', () => {
    const onChange = vi.fn();
    render(
      <RadioGroup name="options" value="a" onChange={onChange}>
        <Radio value="a" label="Option A" />
        <Radio value="b" label="Option B" />
      </RadioGroup>
    );

    fireEvent.click(screen.getByLabelText('Option B'));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('marks correct radio as checked based on value', () => {
    render(
      <RadioGroup name="options" value="b" onChange={() => {}}>
        <Radio value="a" label="Option A" />
        <Radio value="b" label="Option B" />
      </RadioGroup>
    );

    expect(screen.getByLabelText('Option A')).not.toBeChecked();
    expect(screen.getByLabelText('Option B')).toBeChecked();
  });

  it('renders error message', () => {
    render(
      <RadioGroup name="options" value="" onChange={() => {}} error="Please select an option">
        <Radio value="a" label="Option A" />
      </RadioGroup>
    );

    expect(screen.getByText('Please select an option')).toBeInTheDocument();
  });

  it('disables all radios when disabled', () => {
    render(
      <RadioGroup name="options" value="a" onChange={() => {}} disabled>
        <Radio value="a" label="Option A" />
        <Radio value="b" label="Option B" />
      </RadioGroup>
    );

    expect(screen.getByLabelText('Option A')).toBeDisabled();
    expect(screen.getByLabelText('Option B')).toBeDisabled();
  });

  it('has radiogroup role', () => {
    render(
      <RadioGroup name="options" value="a" onChange={() => {}}>
        <Radio value="a" label="Option A" />
      </RadioGroup>
    );

    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
  });
});
