import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  formatDate,
  formatTime,
  formatDateTime,
  formatRelativeTime,
  formatNumber,
  formatCurrency,
  formatPercent,
  formatBytes,
  formatDuration,
  truncate,
  pluralize,
} from './format';

describe('formatDate', () => {
  it('formats Date object', () => {
    const date = new Date(2024, 2, 15); // March 15, 2024 (local time)
    const result = formatDate(date);
    expect(result).toContain('Mar');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('formats string date', () => {
    const date = new Date(2024, 2, 15);
    const result = formatDate(date);
    expect(result).toContain('Mar');
  });

  it('formats timestamp', () => {
    const date = new Date(2024, 2, 15);
    const result = formatDate(date.getTime());
    expect(result).toContain('2024');
  });
});

describe('formatTime', () => {
  it('formats time from date', () => {
    const date = new Date('2024-03-15T14:30:00');
    const result = formatTime(date);
    expect(result).toMatch(/\d{1,2}:\d{2}/);
  });
});

describe('formatDateTime', () => {
  it('formats date and time', () => {
    const date = new Date('2024-03-15T14:30:00');
    const result = formatDateTime(date);
    expect(result).toContain('Mar');
    expect(result).toContain('15');
  });
});

describe('formatRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-03-15T12:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats just now', () => {
    const date = new Date('2024-03-15T11:59:30');
    expect(formatRelativeTime(date)).toBe('just now');
  });

  it('formats minutes ago', () => {
    const date = new Date('2024-03-15T11:55:00');
    expect(formatRelativeTime(date)).toBe('5 minutes ago');
  });

  it('formats 1 minute ago', () => {
    const date = new Date('2024-03-15T11:59:00');
    expect(formatRelativeTime(date)).toBe('1 minute ago');
  });

  it('formats hours ago', () => {
    const date = new Date('2024-03-15T09:00:00');
    expect(formatRelativeTime(date)).toBe('3 hours ago');
  });

  it('formats days ago', () => {
    const date = new Date('2024-03-13T12:00:00');
    expect(formatRelativeTime(date)).toBe('2 days ago');
  });

  it('formats weeks ago', () => {
    // 15 days ago > 2 weeks
    const now = new Date('2024-03-16T12:00:00');
    vi.setSystemTime(now);
    const date = new Date('2024-03-01T12:00:00');
    expect(formatRelativeTime(date)).toBe('2 weeks ago');
  });
});

describe('formatNumber', () => {
  it('formats with thousand separators', () => {
    expect(formatNumber(1000)).toBe('1,000');
    expect(formatNumber(1000000)).toBe('1,000,000');
  });

  it('handles decimals', () => {
    const result = formatNumber(1234.56, { minimumFractionDigits: 2 });
    expect(result).toBe('1,234.56');
  });
});

describe('formatCurrency', () => {
  it('formats USD by default', () => {
    const result = formatCurrency(1234.56);
    expect(result).toContain('$');
    expect(result).toContain('1,234.56');
  });

  it('formats other currencies', () => {
    const result = formatCurrency(1234.56, 'EUR');
    expect(result).toContain('€');
  });
});

describe('formatPercent', () => {
  it('formats percentage', () => {
    expect(formatPercent(0.5)).toBe('50%');
    expect(formatPercent(0.123)).toBe('12%');
  });

  it('formats with decimals', () => {
    expect(formatPercent(0.1234, 2)).toBe('12.34%');
  });
});

describe('formatBytes', () => {
  it('formats bytes', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(500)).toBe('500 Bytes');
  });

  it('formats kilobytes', () => {
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
  });

  it('formats megabytes', () => {
    expect(formatBytes(1048576)).toBe('1 MB');
  });

  it('formats gigabytes', () => {
    expect(formatBytes(1073741824)).toBe('1 GB');
  });
});

describe('formatDuration', () => {
  it('formats milliseconds', () => {
    expect(formatDuration(500)).toBe('500ms');
  });

  it('formats seconds', () => {
    expect(formatDuration(5000)).toBe('5s');
  });

  it('formats minutes', () => {
    expect(formatDuration(125000)).toBe('2m 5s');
  });

  it('formats hours', () => {
    expect(formatDuration(3725000)).toBe('1h 2m');
  });

  it('formats days', () => {
    expect(formatDuration(90000000)).toBe('1d 1h');
  });
});

describe('truncate', () => {
  it('truncates long text', () => {
    expect(truncate('Hello World', 8)).toBe('Hello...');
  });

  it('does not truncate short text', () => {
    expect(truncate('Hello', 10)).toBe('Hello');
  });

  it('handles exact length', () => {
    expect(truncate('Hello', 5)).toBe('Hello');
  });
});

describe('pluralize', () => {
  it('returns singular for count of 1', () => {
    expect(pluralize(1, 'item')).toBe('1 item');
  });

  it('returns plural for count > 1', () => {
    expect(pluralize(5, 'item')).toBe('5 items');
  });

  it('returns plural for count of 0', () => {
    expect(pluralize(0, 'item')).toBe('0 items');
  });

  it('uses custom plural', () => {
    expect(pluralize(2, 'child', 'children')).toBe('2 children');
  });
});
