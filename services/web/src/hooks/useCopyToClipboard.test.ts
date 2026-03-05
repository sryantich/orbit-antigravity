import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCopyToClipboard } from './useCopyToClipboard';

describe('useCopyToClipboard', () => {
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      writable: true,
    });
  });

  it('copies text to clipboard successfully', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard());

    let success: boolean;
    await act(async () => {
      success = await result.current.copy('test text');
    });

    expect(success!).toBe(true);
    expect(writeText).toHaveBeenCalledWith('test text');
    expect(result.current.copied).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('resets copied state after delay', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard(1000));

    await act(async () => {
      await result.current.copy('test');
    });

    expect(result.current.copied).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.copied).toBe(false);
  });

  it('handles clipboard API not available', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard());

    let success: boolean;
    await act(async () => {
      success = await result.current.copy('test');
    });

    expect(success!).toBe(false);
    expect(result.current.copied).toBe(false);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Clipboard API not available');
  });

  it('handles copy failure', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard());

    let success: boolean;
    await act(async () => {
      success = await result.current.copy('test');
    });

    expect(success!).toBe(false);
    expect(result.current.copied).toBe(false);
    expect(result.current.error?.message).toBe('Permission denied');
  });

  it('handles non-Error rejection', async () => {
    const writeText = vi.fn().mockRejectedValue('string error');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('test');
    });

    expect(result.current.error?.message).toBe('Copy failed');
  });

  it('clears error on successful copy', async () => {
    const writeText = vi
      .fn()
      .mockRejectedValueOnce(new Error('First failure'))
      .mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
    });

    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('fail');
    });

    expect(result.current.error).not.toBeNull();

    await act(async () => {
      await result.current.copy('success');
    });

    expect(result.current.error).toBeNull();
    expect(result.current.copied).toBe(true);
  });
});
