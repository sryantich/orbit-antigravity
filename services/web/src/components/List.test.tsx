import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { List, ListItem, ListItemContent, DescriptionList, DescriptionItem } from './List';

describe('List', () => {
  it('renders children', () => {
    render(
      <List>
        <ListItem>Item 1</ListItem>
        <ListItem>Item 2</ListItem>
      </List>
    );

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('has list role', () => {
    render(
      <List>
        <ListItem>Item</ListItem>
      </List>
    );

    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <List className="custom-class">
        <ListItem>Item</ListItem>
      </List>
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('ListItem', () => {
  it('renders children', () => {
    render(<ListItem>Item content</ListItem>);
    expect(screen.getByText('Item content')).toBeInTheDocument();
  });

  it('renders as li by default', () => {
    const { container } = render(<ListItem>Item</ListItem>);
    expect(container.querySelector('li')).toBeInTheDocument();
  });

  it('renders as button when onClick is provided', () => {
    render(<ListItem onClick={() => {}}>Item</ListItem>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<ListItem onClick={onClick}>Clickable</ListItem>);

    fireEvent.click(screen.getByText('Clickable'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    const { container } = render(<ListItem className="custom-class">Item</ListItem>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('ListItemContent', () => {
  it('renders title', () => {
    render(<ListItemContent title="Title" />);
    expect(screen.getByText('Title')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<ListItemContent title="Title" description="Description" />);
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('renders leading content', () => {
    render(<ListItemContent title="Title" leading={<span data-testid="leading">Icon</span>} />);
    expect(screen.getByTestId('leading')).toBeInTheDocument();
  });

  it('renders trailing content', () => {
    render(<ListItemContent title="Title" trailing={<span data-testid="trailing">Action</span>} />);
    expect(screen.getByTestId('trailing')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<ListItemContent title="Title" className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('DescriptionList', () => {
  it('renders children', () => {
    render(
      <DescriptionList>
        <DescriptionItem term="Term">Value</DescriptionItem>
      </DescriptionList>
    );

    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
  });

  it('renders as dl element', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionItem term="Term">Value</DescriptionItem>
      </DescriptionList>
    );

    expect(container.querySelector('dl')).toBeInTheDocument();
  });
});

describe('DescriptionItem', () => {
  it('renders term and value', () => {
    render(<DescriptionItem term="Name">John Doe</DescriptionItem>);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('renders term as dt element', () => {
    const { container } = render(<DescriptionItem term="Term">Value</DescriptionItem>);

    expect(container.querySelector('dt')).toHaveTextContent('Term');
  });

  it('renders value as dd element', () => {
    const { container } = render(<DescriptionItem term="Term">Value</DescriptionItem>);

    expect(container.querySelector('dd')).toHaveTextContent('Value');
  });

  it('applies custom className', () => {
    const { container } = render(
      <DescriptionItem term="Term" className="custom-class">
        Value
      </DescriptionItem>
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});
