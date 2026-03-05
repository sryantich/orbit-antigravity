import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dropdown, DropdownItem, DropdownDivider, DropdownLabel } from './Dropdown';

describe('Dropdown', () => {
  it('renders trigger', () => {
    render(
      <Dropdown trigger={<button>Open Menu</button>}>
        <DropdownItem>Item 1</DropdownItem>
      </Dropdown>
    );

    expect(screen.getByText('Open Menu')).toBeInTheDocument();
  });

  it('does not show menu initially', () => {
    render(
      <Dropdown trigger={<button>Open Menu</button>}>
        <DropdownItem>Item 1</DropdownItem>
      </Dropdown>
    );

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('shows menu when trigger is clicked', () => {
    render(
      <Dropdown trigger={<button>Open Menu</button>}>
        <DropdownItem>Item 1</DropdownItem>
      </Dropdown>
    );

    fireEvent.click(screen.getByText('Open Menu'));

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
  });

  it('hides menu when trigger is clicked again', () => {
    render(
      <Dropdown trigger={<button>Open Menu</button>}>
        <DropdownItem>Item 1</DropdownItem>
      </Dropdown>
    );

    fireEvent.click(screen.getByText('Open Menu'));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Open Menu'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes menu on Escape key', () => {
    render(
      <Dropdown trigger={<button>Open Menu</button>}>
        <DropdownItem>Item 1</DropdownItem>
      </Dropdown>
    );

    fireEvent.click(screen.getByText('Open Menu'));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('DropdownItem', () => {
  it('renders children', () => {
    render(<DropdownItem>Item Text</DropdownItem>);
    expect(screen.getByText('Item Text')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<DropdownItem onClick={onClick}>Click Me</DropdownItem>);

    fireEvent.click(screen.getByText('Click Me'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    const onClick = vi.fn();
    render(
      <DropdownItem onClick={onClick} disabled>
        Disabled
      </DropdownItem>
    );

    const item = screen.getByRole('menuitem');
    expect(item).toBeDisabled();
  });

  it('renders with icon', () => {
    render(<DropdownItem icon={<span data-testid="icon">🔥</span>}>With Icon</DropdownItem>);

    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('applies destructive styles', () => {
    render(<DropdownItem destructive>Delete</DropdownItem>);

    const item = screen.getByRole('menuitem');
    expect(item).toHaveClass('text-red-400');
  });
});

describe('DropdownDivider', () => {
  it('renders separator', () => {
    render(<DropdownDivider />);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });
});

describe('DropdownLabel', () => {
  it('renders label text', () => {
    render(<DropdownLabel>Section Label</DropdownLabel>);
    expect(screen.getByText('Section Label')).toBeInTheDocument();
  });
});
