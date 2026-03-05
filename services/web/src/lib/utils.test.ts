import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  cn,
  formatDate,
  formatRelativeTime,
  truncate,
  capitalize,
  slugify,
  generateId,
  debounce,
} from './utils';

describe('cn', () => {
  it('combines class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('handles undefined', () => {
    expect(cn('foo', undefined, 'bar')).toBe('foo bar');
  });
});

describe('formatDate', () => {
  it('formats date string', () => {
    const result = formatDate('2024-06-15T10:30:00Z');
    expect(result).toMatch(/Jun/);
    expect(result).toMatch(/15/);
  });

  it('formats Date object', () => {
    const result = formatDate(new Date('2024-06-15T10:30:00Z'));
    expect(result).toMatch(/Jun/);
  });
});

describe('formatRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" for recent times', () => {
    const result = formatRelativeTime('2024-06-15T11:59:30Z');
    expect(result).toBe('just now');
  });

  it('returns minutes ago', () => {
    const result = formatRelativeTime('2024-06-15T11:30:00Z');
    expect(result).toBe('30m ago');
  });

  it('returns hours ago', () => {
    const result = formatRelativeTime('2024-06-15T09:00:00Z');
    expect(result).toBe('3h ago');
  });

  it('returns days ago', () => {
    const result = formatRelativeTime('2024-06-13T12:00:00Z');
    expect(result).toBe('2d ago');
  });
});

describe('truncate', () => {
  it('returns string unchanged if shorter than length', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates and adds ellipsis', () => {
    expect(truncate('hello world', 8)).toBe('hello wo...');
  });

  it('handles exact length', () => {
    expect(truncate('hello', 5)).toBe('hello');
  });
});

describe('capitalize', () => {
  it('capitalizes first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('lowercases rest', () => {
    expect(capitalize('HELLO')).toBe('Hello');
  });

  it('handles empty string', () => {
    expect(capitalize('')).toBe('');
  });
});

describe('slugify', () => {
  it('converts to lowercase', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('replaces spaces with hyphens', () => {
    expect(slugify('foo bar baz')).toBe('foo-bar-baz');
  });

  it('removes special characters', () => {
    expect(slugify('hello@world!')).toBe('hello-world');
  });

  it('trims leading/trailing hyphens', () => {
    expect(slugify('  hello  ')).toBe('hello');
  });
});

describe('generateId', () => {
  it('generates unique ids', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });

  it('adds prefix when provided', () => {
    const id = generateId('user');
    expect(id).toMatch(/^user-/);
  });

  it('generates without prefix', () => {
    const id = generateId();
    expect(id).not.toContain('-');
  });
});

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('delays function execution', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced();
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('resets timer on subsequent calls', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced();
    vi.advanceTimersByTime(50);
    debounced();
    vi.advanceTimersByTime(50);

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('passes arguments to function', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('arg1', 'arg2');
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
  });
});
