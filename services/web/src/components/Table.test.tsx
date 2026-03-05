import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from './Table';

describe('Table', () => {
  it('renders table element', () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <Table className="custom-class">
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('TableHead', () => {
  it('renders thead element', () => {
    const { container } = render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Header</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelector('thead')).toBeInTheDocument();
  });
});

describe('TableBody', () => {
  it('renders tbody element', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.querySelector('tbody')).toBeInTheDocument();
  });
});

describe('TableRow', () => {
  it('renders tr element', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.querySelector('tr')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(
      <Table>
        <TableBody>
          <TableRow onClick={onClick}>
            <TableCell>Clickable</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    fireEvent.click(screen.getByText('Clickable').closest('tr')!);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('applies selected styles', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow selected>
            <TableCell>Selected</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.querySelector('tr')).toHaveClass('bg-ag-accent/10');
  });
});

describe('TableHeader', () => {
  it('renders th element', () => {
    const { container } = render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Header</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelector('th')).toBeInTheDocument();
  });

  it('has scope="col" attribute', () => {
    const { container } = render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Header</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelector('th')).toHaveAttribute('scope', 'col');
  });

  it('renders sort indicators when sortable', () => {
    const { container } = render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader sortable>Sortable</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelectorAll('svg')).toHaveLength(2);
  });

  it('calls onSort when sortable header clicked', () => {
    const onSort = vi.fn();
    render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader sortable onSort={onSort}>
              Header
            </TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    fireEvent.click(screen.getByText('Header'));
    expect(onSort).toHaveBeenCalledTimes(1);
  });

  it('applies alignment classes', () => {
    const { container, rerender } = render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader align="right">Header</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelector('th')).toHaveClass('text-right');

    rerender(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader align="center">Header</TableHeader>
          </TableRow>
        </TableHead>
      </Table>
    );

    expect(container.querySelector('th')).toHaveClass('text-center');
  });
});

describe('TableCell', () => {
  it('renders td element', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Cell content</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.querySelector('td')).toBeInTheDocument();
    expect(screen.getByText('Cell content')).toBeInTheDocument();
  });

  it('applies alignment classes', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell align="right">Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(container.querySelector('td')).toHaveClass('text-right');
  });
});

describe('TableEmpty', () => {
  it('renders default message', () => {
    render(
      <Table>
        <TableBody>
          <TableEmpty colSpan={3} />
        </TableBody>
      </Table>
    );

    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('renders custom message', () => {
    render(
      <Table>
        <TableBody>
          <TableEmpty colSpan={3}>Custom empty message</TableEmpty>
        </TableBody>
      </Table>
    );

    expect(screen.getByText('Custom empty message')).toBeInTheDocument();
  });

  it('spans correct number of columns', () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableEmpty colSpan={5} />
        </TableBody>
      </Table>
    );

    expect(container.querySelector('td')).toHaveAttribute('colspan', '5');
  });
});
