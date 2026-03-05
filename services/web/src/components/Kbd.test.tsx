import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Kbd, KeyboardShortcut } from './Kbd';

describe('Kbd', () => {
  it('renders children', () => {
    render(<Kbd>K</Kbd>);
    expect(screen.getByText('K')).toBeInTheDocument();
  });

  it('renders as kbd element', () => {
    const { container } = render(<Kbd>Enter</Kbd>);
    expect(container.querySelector('kbd')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Kbd className="custom-class">K</Kbd>);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('has correct styling classes', () => {
    const { container } = render(<Kbd>K</Kbd>);
    expect(container.firstChild).toHaveClass('font-mono');
    expect(container.firstChild).toHaveClass('rounded');
  });
});

describe('KeyboardShortcut', () => {
  it('renders single key', () => {
    render(<KeyboardShortcut keys={['K']} />);
    expect(screen.getByText('K')).toBeInTheDocument();
  });

  it('renders multiple keys with plus separator', () => {
    render(<KeyboardShortcut keys={['Ctrl', 'K']} />);
    expect(screen.getByText('Ctrl')).toBeInTheDocument();
    expect(screen.getByText('K')).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
  });

  it('formats special keys', () => {
    render(<KeyboardShortcut keys={['Enter']} />);
    expect(screen.getByText('↵')).toBeInTheDocument();
  });

  it('formats escape key', () => {
    render(<KeyboardShortcut keys={['Escape']} />);
    expect(screen.getByText('Esc')).toBeInTheDocument();
  });

  it('formats arrow keys', () => {
    const { rerender } = render(<KeyboardShortcut keys={['up']} />);
    expect(screen.getByText('↑')).toBeInTheDocument();

    rerender(<KeyboardShortcut keys={['down']} />);
    expect(screen.getByText('↓')).toBeInTheDocument();

    rerender(<KeyboardShortcut keys={['left']} />);
    expect(screen.getByText('←')).toBeInTheDocument();

    rerender(<KeyboardShortcut keys={['right']} />);
    expect(screen.getByText('→')).toBeInTheDocument();
  });

  it('uppercases regular keys', () => {
    render(<KeyboardShortcut keys={['a']} />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<KeyboardShortcut keys={['K']} className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('renders complex shortcut', () => {
    render(<KeyboardShortcut keys={['Ctrl', 'Shift', 'P']} />);
    expect(screen.getByText('Ctrl')).toBeInTheDocument();
    expect(screen.getByText('⇧')).toBeInTheDocument();
    expect(screen.getByText('P')).toBeInTheDocument();
    expect(screen.getAllByText('+')).toHaveLength(2);
  });
});
