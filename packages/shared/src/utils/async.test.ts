import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { retry, sleep, withTimeout, debounce, throttle, batch, deferred } from './async';

describe('async utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('sleep', () => {
    it('resolves after specified time', async () => {
      const promise = sleep(1000);
      vi.advanceTimersByTime(1000);
      await expect(promise).resolves.toBeUndefined();
    });
  });

  describe('retry', () => {
    it('returns result on first success', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await retry(fn);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('retries on failure and succeeds', async () => {
      const fn = vi.fn().mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce('success');

      const promise = retry(fn, { initialDelay: 100 });

      // First call fails
      await vi.advanceTimersByTimeAsync(0);

      // Wait for retry delay
      await vi.advanceTimersByTimeAsync(100);

      const result = await promise;
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('throws after max attempts', async () => {
      vi.useRealTimers();
      const error = new Error('persistent failure');
      const fn = vi.fn().mockRejectedValue(error);

      await expect(retry(fn, { maxAttempts: 3, initialDelay: 10 })).rejects.toThrow(
        'persistent failure'
      );
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('calls onRetry callback', async () => {
      const onRetry = vi.fn();
      const fn = vi.fn().mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce('success');

      const promise = retry(fn, { initialDelay: 100, onRetry });

      await vi.advanceTimersByTimeAsync(0);
      await vi.advanceTimersByTimeAsync(100);

      await promise;
      expect(onRetry).toHaveBeenCalledWith(expect.any(Error), 1, 100);
    });

    it('respects isRetryable function', async () => {
      const error = new Error('non-retryable');
      const fn = vi.fn().mockRejectedValue(error);
      const isRetryable = vi.fn().mockReturnValue(false);

      await expect(retry(fn, { isRetryable })).rejects.toThrow('non-retryable');
      expect(fn).toHaveBeenCalledTimes(1);
      expect(isRetryable).toHaveBeenCalledWith(error);
    });

    it('uses exponential backoff', async () => {
      vi.useRealTimers();
      const onRetry = vi.fn();
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      await expect(
        retry(fn, {
          maxAttempts: 4,
          initialDelay: 10,
          backoffFactor: 2,
          onRetry,
        })
      ).rejects.toThrow();

      expect(onRetry).toHaveBeenNthCalledWith(1, expect.any(Error), 1, 10);
      expect(onRetry).toHaveBeenNthCalledWith(2, expect.any(Error), 2, 20);
      expect(onRetry).toHaveBeenNthCalledWith(3, expect.any(Error), 3, 40);
    });
  });

  describe('withTimeout', () => {
    it('returns result if function completes in time', async () => {
      const fn = vi.fn().mockResolvedValue('result');
      const result = await withTimeout(fn, 1000);
      expect(result).toBe('result');
    });

    it('rejects with timeout error if function takes too long', async () => {
      const fn = () => new Promise((resolve) => setTimeout(resolve, 2000));
      const promise = withTimeout(fn, 1000);

      vi.advanceTimersByTime(1000);

      await expect(promise).rejects.toThrow('Operation timed out');
    });

    it('uses custom timeout error', async () => {
      const fn = () => new Promise((resolve) => setTimeout(resolve, 2000));
      const customError = new Error('Custom timeout');
      const promise = withTimeout(fn, 1000, customError);

      vi.advanceTimersByTime(1000);

      await expect(promise).rejects.toThrow('Custom timeout');
    });
  });

  describe('debounce', () => {
    it('delays function execution', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);

      debounced();
      expect(fn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('resets delay on subsequent calls', () => {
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

  describe('throttle', () => {
    it('executes immediately on first call', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);

      throttled();
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('ignores calls within throttle period', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);

      throttled();
      throttled();
      throttled();

      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('allows call after throttle period', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);

      throttled();
      vi.advanceTimersByTime(100);
      throttled();

      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('passes arguments to function', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);

      throttled('arg1', 'arg2');
      expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });

  describe('batch', () => {
    it('processes items in batches', async () => {
      vi.useRealTimers();
      const items = [1, 2, 3, 4, 5];
      const fn = vi.fn().mockImplementation(async (x) => x * 2);

      const results = await batch(items, fn, 2);

      expect(results).toEqual([2, 4, 6, 8, 10]);
      expect(fn).toHaveBeenCalledTimes(5);
    });

    it('maintains order of results', async () => {
      vi.useRealTimers();
      const items = ['a', 'b', 'c'];
      const fn = vi.fn().mockImplementation(async (x) => x.toUpperCase());

      const results = await batch(items, fn, 2);

      expect(results).toEqual(['A', 'B', 'C']);
    });

    it('handles empty array', async () => {
      const fn = vi.fn();
      const results = await batch([], fn);
      expect(results).toEqual([]);
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('deferred', () => {
    it('creates a resolvable promise', async () => {
      const { promise, resolve } = deferred<string>();

      resolve('value');

      await expect(promise).resolves.toBe('value');
    });

    it('creates a rejectable promise', async () => {
      const { promise, reject } = deferred<string>();

      reject(new Error('rejected'));

      await expect(promise).rejects.toThrow('rejected');
    });
  });
});
