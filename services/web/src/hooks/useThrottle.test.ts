import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useThrottle, useThrottledCallback } from './useThrottle';

describe('useThrottle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useThrottle('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('throttles value updates within delay window', () => {
    const { result, rerender } = renderHook(({ value }) => useThrottle(value, 500), {
      initialProps: { value: 'a' },
    });

    // Immediate rerender within throttle window - should not update yet
    rerender({ value: 'b' });
    expect(result.current).toBe('a');

    // After delay, value should update
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe('b');
  });

  it('delays subsequent rapid updates', () => {
    const { result, rerender } = renderHook(({ value }) => useThrottle(value, 500), {
      initialProps: { value: 'a' },
    });

    // Simulate rapid updates within throttle window
    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender({ value: 'b' });

    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender({ value: 'c' });

    // Value should eventually update
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe('c');
  });
});

describe('useThrottledCallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('executes callback immediately on first call', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottledCallback(callback, 500));

    result.current('arg1');

    expect(callback).toHaveBeenCalledWith('arg1');
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('throttles subsequent calls', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottledCallback(callback, 500));

    result.current('first');
    result.current('second');
    result.current('third');

    // Only first call executed immediately
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('first');

    // After delay, the latest pending call executes
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith('third');
  });

  it('allows new call after throttle period', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottledCallback(callback, 500));

    result.current('first');

    act(() => {
      vi.advanceTimersByTime(600);
    });

    result.current('second');

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith('second');
  });

  it('cleans up on unmount', () => {
    const callback = vi.fn();
    const { result, unmount } = renderHook(() => useThrottledCallback(callback, 500));

    result.current('first');
    result.current('second'); // This would be scheduled

    unmount();

    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Only the first immediate call should have happened
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
