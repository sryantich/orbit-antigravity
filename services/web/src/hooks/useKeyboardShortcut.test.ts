import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardShortcut, useEscapeKey } from './useKeyboardShortcut';

describe('useKeyboardShortcut', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls callback when key is pressed', () => {
    const callback = vi.fn();

    renderHook(() => useKeyboardShortcut({ key: 'a' }, callback));

    const event = new KeyboardEvent('keydown', { key: 'a' });
    document.dispatchEvent(event);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('does not call callback for different key', () => {
    const callback = vi.fn();

    renderHook(() => useKeyboardShortcut({ key: 'a' }, callback));

    const event = new KeyboardEvent('keydown', { key: 'b' });
    document.dispatchEvent(event);

    expect(callback).not.toHaveBeenCalled();
  });

  it('handles modifier keys', () => {
    const callback = vi.fn();

    renderHook(() => useKeyboardShortcut({ key: 's', modifiers: ['ctrl'] }, callback));

    // Without ctrl
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's' }));
    expect(callback).not.toHaveBeenCalled();

    // With ctrl
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true }));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('respects enabled flag', () => {
    const callback = vi.fn();

    renderHook(() => useKeyboardShortcut({ key: 'a' }, callback, false));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));

    expect(callback).not.toHaveBeenCalled();
  });

  it('cleans up on unmount', () => {
    const callback = vi.fn();

    const { unmount } = renderHook(() => useKeyboardShortcut({ key: 'a' }, callback));

    unmount();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));

    expect(callback).not.toHaveBeenCalled();
  });
});

describe('useEscapeKey', () => {
  it('calls callback on Escape', () => {
    const callback = vi.fn();

    renderHook(() => useEscapeKey(callback));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(callback).toHaveBeenCalledTimes(1);
  });
});
