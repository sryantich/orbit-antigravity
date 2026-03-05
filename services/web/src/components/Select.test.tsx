import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

const options = [
  { value: 'us-east-1', label: 'US East' },
  { value: 'us-west-2', label: 'US West' },
  { value: 'eu-west-1', label: 'EU West' },
];

describe('Select', () => {
  it('renders with label', () => {
    render(<Select label="Region" name="region" options={options} />);

    expect(screen.getByLabelText('Region')).toBeInTheDocument();
  });

  it('renders options', () => {
    render(<Select name="region" options={options} />);

    expect(screen.getByText('US East')).toBeInTheDocument();
    expect(screen.getByText('US West')).toBeInTheDocument();
    expect(screen.getByText('EU West')).toBeInTheDocument();
  });

  it('renders placeholder', () => {
    render(<Select name="region" options={options} placeholder="Select a region" />);

    expect(screen.getByText('Select a region')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = vi.fn();
    render(<Select name="region" options={options} onChange={handleChange} />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'us-west-2' },
    });

    expect(handleChange).toHaveBeenCalled();
  });

  it('displays error message', () => {
    render(<Select name="region" options={options} error="Please select a region" />);

    expect(screen.getByText('Please select a region')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('displays hint message', () => {
    render(<Select name="region" options={options} hint="Choose the region closest to you" />);

    expect(screen.getByText('Choose the region closest to you')).toBeInTheDocument();
  });

  it('renders disabled options', () => {
    const optionsWithDisabled = [
      ...options,
      { value: 'ap-south-1', label: 'Asia Pacific (Coming Soon)', disabled: true },
    ];

    render(<Select name="region" options={optionsWithDisabled} />);

    const disabledOption = screen.getByText('Asia Pacific (Coming Soon)');
    expect(disabledOption).toBeDisabled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Select name="region" options={options} disabled />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });
});
