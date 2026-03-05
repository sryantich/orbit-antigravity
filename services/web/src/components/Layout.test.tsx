import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Layout } from './Layout';

function renderWithRouter(ui: React.ReactNode, initialRoute = '/') {
  return render(<MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>);
}

describe('Layout', () => {
  it('renders children', () => {
    renderWithRouter(
      <Layout>
        <div>Page content</div>
      </Layout>
    );
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });

  it('displays Antigravity header', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Antigravity')).toBeInTheDocument();
  });

  it('shows connection status', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText(/Connected/)).toBeInTheDocument();
  });

  it('renders navigation items', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    expect(screen.getByText('Instances')).toBeInTheDocument();
    expect(screen.getByText('Manager')).toBeInTheDocument();
    expect(screen.getByText('Artifacts')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('highlights active nav item for root path', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>,
      '/'
    );

    const managerLink = screen.getByText('Manager').closest('a');
    expect(managerLink).toHaveClass('text-ag-accent');
  });

  it('highlights active nav item for instances', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>,
      '/instances'
    );

    const instancesLink = screen.getByText('Instances').closest('a');
    expect(instancesLink).toHaveClass('text-ag-accent');
  });

  it('highlights active nav item for artifacts', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>,
      '/artifacts'
    );

    const artifactsLink = screen.getByText('Artifacts').closest('a');
    expect(artifactsLink).toHaveClass('text-ag-accent');
  });

  it('highlights active nav item for settings', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>,
      '/settings'
    );

    const settingsLink = screen.getByText('Settings').closest('a');
    expect(settingsLink).toHaveClass('text-ag-accent');
  });

  it('has notification button in header', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    const buttons = document.querySelectorAll('header button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('nav links have correct hrefs', () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    expect(screen.getByText('Instances').closest('a')).toHaveAttribute('href', '/instances');
    expect(screen.getByText('Manager').closest('a')).toHaveAttribute('href', '/');
    expect(screen.getByText('Artifacts').closest('a')).toHaveAttribute('href', '/artifacts');
    expect(screen.getByText('Settings').closest('a')).toHaveAttribute('href', '/settings');
  });
});
