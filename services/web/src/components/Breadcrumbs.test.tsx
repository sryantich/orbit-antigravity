import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Breadcrumbs } from './Breadcrumbs';

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Breadcrumbs', () => {
  it('renders breadcrumb items', () => {
    renderWithRouter(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: 'Widget' },
        ]}
      />
    );

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Widget')).toBeInTheDocument();
  });

  it('renders links for items with href except last', () => {
    renderWithRouter(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: 'Widget' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products');
    expect(screen.queryByRole('link', { name: 'Widget' })).not.toBeInTheDocument();
  });

  it('marks last item as current page', () => {
    renderWithRouter(
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Current Page' }]} />
    );

    expect(screen.getByText('Current Page')).toHaveAttribute('aria-current', 'page');
  });

  it('has navigation landmark', () => {
    renderWithRouter(<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Page' }]} />);

    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'Breadcrumb');
  });

  it('renders custom separator', () => {
    renderWithRouter(
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Page' }]}
        separator={<span data-testid="separator">/</span>}
      />
    );

    expect(screen.getByTestId('separator')).toBeInTheDocument();
  });

  it('renders icons when provided', () => {
    renderWithRouter(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/', icon: <span data-testid="home-icon">🏠</span> },
          { label: 'Page' },
        ]}
      />
    );

    expect(screen.getByTestId('home-icon')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = renderWithRouter(
      <Breadcrumbs items={[{ label: 'Home' }]} className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('renders single item without separator', () => {
    renderWithRouter(<Breadcrumbs items={[{ label: 'Home' }]} />);

    expect(screen.getByText('Home')).toBeInTheDocument();
    // Should only have one list item
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});
