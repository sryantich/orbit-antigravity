import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAsync, useAsyncCallback } from './useAsync';

describe('useAsync', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts in idle state', () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsync(asyncFn));

    expect(result.current.isIdle).toBe(true);
    expect(result.current.status).toBe('idle');
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('executes immediately when immediate is true', async () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsync(asyncFn, true));

    expect(result.current.isPending).toBe(true);

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data).toBe('result');
  });

  it('handles successful execution', async () => {
    const asyncFn = vi.fn().mockResolvedValue('success data');
    const { result } = renderHook(() => useAsync(asyncFn));

    await act(async () => {
      result.current.execute();
      await vi.runAllTimersAsync();
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data).toBe('success data');
    expect(result.current.error).toBeNull();
  });

  it('handles errors', async () => {
    const error = new Error('Test error');
    const asyncFn = vi.fn().mockRejectedValue(error);
    const { result } = renderHook(() => useAsync(asyncFn));

    await act(async () => {
      result.current.execute();
      await vi.runAllTimersAsync();
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBe(error);
    expect(result.current.data).toBeNull();
  });

  it('handles non-Error rejections', async () => {
    const asyncFn = vi.fn().mockRejectedValue('string error');
    const { result } = renderHook(() => useAsync(asyncFn));

    await act(async () => {
      result.current.execute();
      await vi.runAllTimersAsync();
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.error?.message).toBe('string error');
  });

  it('resets state', async () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsync(asyncFn));

    await act(async () => {
      result.current.execute();
      await vi.runAllTimersAsync();
    });

    expect(result.current.isSuccess).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.isIdle).toBe(true);
    expect(result.current.data).toBeNull();
  });

  it('returns result from execute', async () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsync(asyncFn));

    let executeResult: unknown = null;
    await act(async () => {
      executeResult = await result.current.execute();
    });

    expect(executeResult).toBe('result');
  });
});

describe('useAsyncCallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts in idle state', () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsyncCallback(asyncFn));

    expect(result.current.isIdle).toBe(true);
  });

  it('passes arguments to async function', async () => {
    const asyncFn = vi.fn().mockResolvedValue('result');
    const { result } = renderHook(() => useAsyncCallback(asyncFn));

    await act(async () => {
      result.current.execute('arg1', 'arg2');
      await vi.runAllTimersAsync();
    });

    expect(asyncFn).toHaveBeenCalledWith('arg1', 'arg2');
  });

  it('handles success with arguments', async () => {
    const asyncFn = vi.fn().mockImplementation((a: number, b: number) => Promise.resolve(a + b));
    const { result } = renderHook(() => useAsyncCallback(asyncFn));

    await act(async () => {
      result.current.execute(2, 3);
      await vi.runAllTimersAsync();
    });

    expect(result.current.data).toBe(5);
  });
});
