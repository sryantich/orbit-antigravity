import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormField, FormSection, FormActions } from './FormField';

describe('FormField', () => {
  it('renders children', () => {
    render(
      <FormField>
        <input type="text" />
      </FormField>
    );
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(
      <FormField label="Email" htmlFor="email">
        <input type="email" id="email" />
      </FormField>
    );
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('shows required indicator', () => {
    render(
      <FormField label="Email" required>
        <input type="email" />
      </FormField>
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('renders hint when provided', () => {
    render(
      <FormField hint="Enter your email address">
        <input type="email" />
      </FormField>
    );
    expect(screen.getByText('Enter your email address')).toBeInTheDocument();
  });

  it('renders error instead of hint when error is present', () => {
    render(
      <FormField hint="Enter your email" error="Email is required">
        <input type="email" />
      </FormField>
    );
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.queryByText('Enter your email')).not.toBeInTheDocument();
  });

  it('error has alert role', () => {
    render(
      <FormField error="Error message">
        <input type="text" />
      </FormField>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Error message');
  });

  it('applies custom className', () => {
    const { container } = render(
      <FormField className="custom-class">
        <input type="text" />
      </FormField>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('FormSection', () => {
  it('renders children', () => {
    render(
      <FormSection>
        <input type="text" placeholder="Field" />
      </FormSection>
    );
    expect(screen.getByPlaceholderText('Field')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <FormSection title="Personal Information">
        <input type="text" />
      </FormSection>
    );
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <FormSection description="Please fill in your details">
        <input type="text" />
      </FormSection>
    );
    expect(screen.getByText('Please fill in your details')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <FormSection className="custom-class">
        <input type="text" />
      </FormSection>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('FormActions', () => {
  it('renders children', () => {
    render(
      <FormActions>
        <button>Cancel</button>
        <button>Submit</button>
      </FormActions>
    );
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Submit')).toBeInTheDocument();
  });

  it('applies alignment classes', () => {
    const { container, rerender } = render(
      <FormActions align="left">
        <button>Action</button>
      </FormActions>
    );
    expect(container.firstChild).toHaveClass('justify-start');

    rerender(
      <FormActions align="center">
        <button>Action</button>
      </FormActions>
    );
    expect(container.firstChild).toHaveClass('justify-center');

    rerender(
      <FormActions align="between">
        <button>Action</button>
      </FormActions>
    );
    expect(container.firstChild).toHaveClass('justify-between');
  });

  it('defaults to right alignment', () => {
    const { container } = render(
      <FormActions>
        <button>Action</button>
      </FormActions>
    );
    expect(container.firstChild).toHaveClass('justify-end');
  });

  it('applies custom className', () => {
    const { container } = render(
      <FormActions className="custom-class">
        <button>Action</button>
      </FormActions>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
