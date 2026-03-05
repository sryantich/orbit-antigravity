import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination, PaginationInfo } from './Pagination';

describe('Pagination', () => {
  it('renders page numbers', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />);

    expect(screen.getByLabelText('Page 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 2')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 5')).toBeInTheDocument();
  });

  it('calls onPageChange when page is clicked', () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByLabelText('Page 3'));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('marks current page as active', () => {
    render(<Pagination currentPage={3} totalPages={5} onPageChange={() => {}} />);

    const currentPage = screen.getByLabelText('Page 3');
    expect(currentPage).toHaveAttribute('aria-current', 'page');
  });

  it('disables previous button on first page', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />);

    expect(screen.getByLabelText('Previous page')).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(<Pagination currentPage={5} totalPages={5} onPageChange={() => {}} />);

    expect(screen.getByLabelText('Next page')).toBeDisabled();
  });

  it('calls onPageChange with previous page', () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByLabelText('Previous page'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange with next page', () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('returns null when totalPages is 1', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />
    );

    expect(container.firstChild).toBeNull();
  });

  it('shows ellipsis for many pages', () => {
    render(<Pagination currentPage={5} totalPages={10} onPageChange={() => {}} />);

    expect(screen.getAllByText('...').length).toBeGreaterThan(0);
  });

  it('has navigation landmark', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />);

    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'Pagination');
  });
});

describe('PaginationInfo', () => {
  it('shows correct range', () => {
    render(<PaginationInfo currentPage={1} pageSize={10} totalItems={100} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('calculates correct range for middle page', () => {
    render(<PaginationInfo currentPage={3} pageSize={10} totalItems={100} />);

    expect(screen.getByText('21')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument();
  });

  it('caps end at totalItems for last page', () => {
    render(<PaginationInfo currentPage={4} pageSize={10} totalItems={35} />);

    expect(screen.getByText('31')).toBeInTheDocument();
    // 35 appears twice (as end and as total), so use getAllByText
    expect(screen.getAllByText('35')).toHaveLength(2);
  });

  it('applies custom className', () => {
    const { container } = render(
      <PaginationInfo currentPage={1} pageSize={10} totalItems={100} className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});
