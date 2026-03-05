import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDocumentTitle } from './useDocumentTitle';

describe('useDocumentTitle', () => {
  const originalTitle = document.title;

  beforeEach(() => {
    document.title = 'Original Title';
  });

  afterEach(() => {
    document.title = originalTitle;
  });

  it('sets document title with app name', () => {
    renderHook(() => useDocumentTitle('Dashboard'));

    expect(document.title).toBe('Dashboard | Orbit');
  });

  it('sets just app name when title is empty', () => {
    renderHook(() => useDocumentTitle(''));

    expect(document.title).toBe('Orbit');
  });

  it('restores original title on unmount by default', () => {
    const { unmount } = renderHook(() => useDocumentTitle('Test'));

    expect(document.title).toBe('Test | Orbit');

    unmount();

    expect(document.title).toBe('Original Title');
  });

  it('retains title on unmount when retainOnUnmount is true', () => {
    const { unmount } = renderHook(() => useDocumentTitle('Test', true));

    expect(document.title).toBe('Test | Orbit');

    unmount();

    expect(document.title).toBe('Test | Orbit');
  });

  it('updates title when prop changes', () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: 'Page 1' },
    });

    expect(document.title).toBe('Page 1 | Orbit');

    rerender({ title: 'Page 2' });

    expect(document.title).toBe('Page 2 | Orbit');
  });
});
