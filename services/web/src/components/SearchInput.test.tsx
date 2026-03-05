import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders with default placeholder', () => {
    render(<SearchInput />);
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    render(<SearchInput placeholder="Find items..." />);
    expect(screen.getByPlaceholderText('Find items...')).toBeInTheDocument();
  });

  it('calls onChange immediately on input', () => {
    const onChange = vi.fn();
    render(<SearchInput onChange={onChange} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'test' } });

    expect(onChange).toHaveBeenCalledWith('test');
  });

  it('calls onSearch after debounce delay', () => {
    const onSearch = vi.fn();
    render(<SearchInput onSearch={onSearch} debounceMs={300} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'test' } });

    expect(onSearch).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);

    expect(onSearch).toHaveBeenCalledWith('test');
  });

  it('shows clear button when value exists', () => {
    render(<SearchInput value="test" onChange={vi.fn()} />);

    expect(screen.getByLabelText('Clear search')).toBeInTheDocument();
  });

  it('hides clear button when value is empty', () => {
    render(<SearchInput value="" onChange={vi.fn()} />);

    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument();
  });

  it('clears value when clear button clicked', () => {
    const onChange = vi.fn();
    const onSearch = vi.fn();
    const onClear = vi.fn();

    render(<SearchInput value="test" onChange={onChange} onSearch={onSearch} onClear={onClear} />);

    fireEvent.click(screen.getByLabelText('Clear search'));

    expect(onChange).toHaveBeenCalledWith('');
    expect(onSearch).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalled();
  });

  it('shows loading spinner when loading', () => {
    render(<SearchInput loading />);

    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('renders small size', () => {
    render(<SearchInput size="sm" />);

    const input = screen.getByRole('searchbox');
    expect(input.className).toContain('h-8');
  });

  it('renders large size', () => {
    render(<SearchInput size="lg" />);

    const input = screen.getByRole('searchbox');
    expect(input.className).toContain('h-12');
  });

  it('works as uncontrolled component', () => {
    const onSearch = vi.fn();
    render(<SearchInput onSearch={onSearch} />);

    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'query' } });

    expect(input).toHaveValue('query');
  });

  it('applies custom className', () => {
    render(<SearchInput className="custom-class" />);

    const wrapper = screen.getByRole('searchbox').parentElement;
    expect(wrapper?.className).toContain('custom-class');
  });

  it('forwards ref to input element', () => {
    const ref = vi.fn();
    render(<SearchInput ref={ref} />);

    expect(ref).toHaveBeenCalled();
    expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
  });
});
