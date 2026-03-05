import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { NotFound } from './NotFound';

describe('NotFound', () => {
  it('renders 404 message', () => {
    render(
      <BrowserRouter>
        <NotFound />
      </BrowserRouter>
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });

  it('displays helpful description', () => {
    render(
      <BrowserRouter>
        <NotFound />
      </BrowserRouter>
    );

    expect(screen.getByText(/page you're looking for doesn't exist/i)).toBeInTheDocument();
  });

  it('has link to dashboard', () => {
    render(
      <BrowserRouter>
        <NotFound />
      </BrowserRouter>
    );

    const dashboardLink = screen.getByText('Go to Dashboard');
    expect(dashboardLink).toBeInTheDocument();
    expect(dashboardLink.closest('a')).toHaveAttribute('href', '/');
  });

  it('has link to instances', () => {
    render(
      <BrowserRouter>
        <NotFound />
      </BrowserRouter>
    );

    const instancesLink = screen.getByText('View Instances');
    expect(instancesLink).toBeInTheDocument();
    expect(instancesLink.closest('a')).toHaveAttribute('href', '/instances');
  });
});
