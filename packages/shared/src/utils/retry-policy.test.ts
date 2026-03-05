import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  RetryPolicy,
  RetryExhaustedError,
  RetryTimeoutError,
  createRetryPolicy,
  createExponentialBackoff,
  createExponentialBackoffWithJitter,
  createFixedRetry,
  createLinearBackoff,
  withRetryPolicy,
  withExponentialBackoff,
  fixedBackoff,
  linearBackoff,
  exponentialBackoff,
  fibonacciBackoff,
  applyJitter,
  applyFullJitter,
  applyEqualJitter,
  calculateDelay,
  isRetryExhaustedError,
  isRetryTimeoutError,
  retryableHttpStatuses,
  retryableErrors,
  nonRetryableErrors,
  allRetryable,
  anyRetryable,
} from './retry-policy';

describe('Retry Policy Utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Backoff Strategies', () => {
    it('fixedBackoff returns constant delay', () => {
      expect(fixedBackoff(1000)).toBe(1000);
      expect(fixedBackoff(500)).toBe(500);
    });

    it('linearBackoff increases linearly', () => {
      expect(linearBackoff(1000, 1, 1)).toBe(1000);
      expect(linearBackoff(1000, 2, 1)).toBe(2000);
      expect(linearBackoff(1000, 3, 1)).toBe(3000);
      expect(linearBackoff(1000, 4, 1)).toBe(4000);
    });

    it('linearBackoff respects multiplier', () => {
      expect(linearBackoff(1000, 1, 2)).toBe(1000);
      expect(linearBackoff(1000, 2, 2)).toBe(3000);
      expect(linearBackoff(1000, 3, 2)).toBe(5000);
    });

    it('exponentialBackoff increases exponentially', () => {
      expect(exponentialBackoff(1000, 1, 2)).toBe(1000);
      expect(exponentialBackoff(1000, 2, 2)).toBe(2000);
      expect(exponentialBackoff(1000, 3, 2)).toBe(4000);
      expect(exponentialBackoff(1000, 4, 2)).toBe(8000);
    });

    it('exponentialBackoff respects multiplier', () => {
      expect(exponentialBackoff(1000, 1, 3)).toBe(1000);
      expect(exponentialBackoff(1000, 2, 3)).toBe(3000);
      expect(exponentialBackoff(1000, 3, 3)).toBe(9000);
    });

    it('fibonacciBackoff follows fibonacci sequence', () => {
      expect(fibonacciBackoff(1000, 1)).toBe(1000);
      expect(fibonacciBackoff(1000, 2)).toBe(1000);
      expect(fibonacciBackoff(1000, 3)).toBe(2000);
      expect(fibonacciBackoff(1000, 4)).toBe(3000);
      expect(fibonacciBackoff(1000, 5)).toBe(5000);
      expect(fibonacciBackoff(1000, 6)).toBe(8000);
    });
  });

  describe('Jitter Functions', () => {
    it('applyJitter with 0 returns original delay', () => {
      expect(applyJitter(1000, 0)).toBe(1000);
    });

    it('applyJitter with value returns delay within range', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const result = applyJitter(1000, 0.5);
      expect(result).toBeGreaterThanOrEqual(750);
      expect(result).toBeLessThanOrEqual(1250);
    });

    it('applyFullJitter returns value between 0 and delay', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(applyFullJitter(1000)).toBe(500);

      vi.spyOn(Math, 'random').mockReturnValue(0);
      expect(applyFullJitter(1000)).toBe(0);

      vi.spyOn(Math, 'random').mockReturnValue(1);
      expect(applyFullJitter(1000)).toBe(1000);
    });

    it('applyEqualJitter returns value between half and full delay', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      expect(applyEqualJitter(1000)).toBe(500);

      vi.spyOn(Math, 'random').mockReturnValue(1);
      expect(applyEqualJitter(1000)).toBe(1000);

      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(applyEqualJitter(1000)).toBe(750);
    });
  });

  describe('calculateDelay', () => {
    it('calculates fixed delay', () => {
      const delay = calculateDelay({ maxAttempts: 3, initialDelay: 1000, strategy: 'fixed' }, 2);
      expect(delay).toBe(1000);
    });

    it('calculates exponential delay', () => {
      const delay = calculateDelay(
        { maxAttempts: 3, initialDelay: 1000, strategy: 'exponential' },
        3
      );
      expect(delay).toBe(4000);
    });

    it('respects maxDelay', () => {
      const delay = calculateDelay(
        { maxAttempts: 5, initialDelay: 1000, strategy: 'exponential', maxDelay: 5000 },
        10
      );
      expect(delay).toBe(5000);
    });

    it('applies jitter when configured', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const delay = calculateDelay(
        { maxAttempts: 3, initialDelay: 1000, strategy: 'fixed', jitter: 0.5 },
        1
      );
      expect(delay).toBeGreaterThanOrEqual(750);
      expect(delay).toBeLessThanOrEqual(1250);
    });
  });

  describe('RetryPolicy', () => {
    it('executes successfully on first try', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 100,
      });

      const fn = vi.fn().mockResolvedValue('success');
      const result = await policy.execute(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('retries on failure', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
      });

      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail1'))
        .mockRejectedValueOnce(new Error('fail2'))
        .mockResolvedValue('success');

      const result = await policy.execute(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('throws RetryExhaustedError when all attempts fail', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
      });

      const fn = vi.fn().mockRejectedValue(new Error('always fails'));

      await expect(policy.execute(fn)).rejects.toThrow(RetryExhaustedError);
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('calls onRetry callback', async () => {
      vi.useRealTimers();

      const onRetry = vi.fn();
      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
        onRetry,
      });

      const error = new Error('fail');
      const fn = vi.fn().mockRejectedValueOnce(error).mockResolvedValue('success');

      await policy.execute(fn);

      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(onRetry).toHaveBeenCalledWith(error, 1, expect.any(Number));
    });

    it('respects isRetryable function', async () => {
      vi.useRealTimers();

      class NonRetryableError extends Error {}

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
        isRetryable: (error) => !(error instanceof NonRetryableError),
      });

      const fn = vi.fn().mockRejectedValue(new NonRetryableError('not retryable'));

      await expect(policy.execute(fn)).rejects.toThrow(RetryExhaustedError);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('passes attempt number to function', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
      });

      const attempts: number[] = [];
      const fn = vi.fn().mockImplementation((attempt: number) => {
        attempts.push(attempt);
        if (attempt < 3) throw new Error('fail');
        return Promise.resolve('success');
      });

      await policy.execute(fn);

      expect(attempts).toEqual([1, 2, 3]);
    });

    it('getDelaySequence returns all delays', () => {
      const policy = createRetryPolicy({
        maxAttempts: 4,
        initialDelay: 1000,
        strategy: 'exponential',
        multiplier: 2,
      });

      const delays = policy.getDelaySequence();
      expect(delays).toEqual([1000, 2000, 4000, 8000]);
    });

    it('getMaxTotalTime sums all delays', () => {
      const policy = createRetryPolicy({
        maxAttempts: 4,
        initialDelay: 1000,
        strategy: 'exponential',
        multiplier: 2,
      });

      expect(policy.getMaxTotalTime()).toBe(15000);
    });
  });

  describe('RetryPolicy with timeout', () => {
    it('throws on attempt timeout', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
        attemptTimeout: 50,
      });

      const fn = vi.fn().mockImplementation(async () => {
        await new Promise((r) => setTimeout(r, 100));
        return 'slow';
      });

      await expect(policy.execute(fn)).rejects.toThrow(RetryExhaustedError);
    });

    it('throws RetryTimeoutError on total timeout', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 10,
        initialDelay: 100,
        totalTimeout: 150,
      });

      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      await expect(policy.execute(fn)).rejects.toThrow(RetryTimeoutError);
    });
  });

  describe('executeWithResult', () => {
    it('returns success result', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 3,
        initialDelay: 10,
      });

      const result = await policy.executeWithResult(async () => 'success');

      expect(result.success).toBe(true);
      expect(result.value).toBe('success');
    });

    it('returns failure result on exhaustion', async () => {
      vi.useRealTimers();

      const policy = createRetryPolicy({
        maxAttempts: 2,
        initialDelay: 10,
      });

      const result = await policy.executeWithResult(async () => {
        throw new Error('fail');
      });

      expect(result.success).toBe(false);
      expect(result.attempts).toBe(2);
    });
  });

  describe('Factory Functions', () => {
    it('createExponentialBackoff creates policy', () => {
      const policy = createExponentialBackoff(3, 1000);
      expect(policy).toBeInstanceOf(RetryPolicy);
      expect(policy.getDelaySequence()).toEqual([1000, 2000, 4000]);
    });

    it('createExponentialBackoffWithJitter creates policy with jitter', () => {
      const policy = createExponentialBackoffWithJitter(3, 1000);
      expect(policy).toBeInstanceOf(RetryPolicy);
      // Jitter makes delays vary, but they should be in reasonable range
      const delays = policy.getDelaySequence();
      expect(delays[0]).toBeLessThanOrEqual(1000);
      expect(delays[1]).toBeLessThanOrEqual(2000);
    });

    it('createFixedRetry creates fixed delay policy', () => {
      const policy = createFixedRetry(3, 500);
      expect(policy.getDelaySequence()).toEqual([500, 500, 500]);
    });

    it('createLinearBackoff creates linear policy', () => {
      const policy = createLinearBackoff(4, 1000);
      expect(policy.getDelaySequence()).toEqual([1000, 2000, 3000, 4000]);
    });
  });

  describe('Wrapper Functions', () => {
    it('withRetryPolicy wraps function', async () => {
      vi.useRealTimers();

      const fn = vi.fn().mockResolvedValue('success');
      const result = await withRetryPolicy(fn, {
        maxAttempts: 3,
        initialDelay: 10,
      });

      expect(result).toBe('success');
    });

    it('withExponentialBackoff uses defaults', async () => {
      vi.useRealTimers();

      const fn = vi.fn().mockResolvedValue('success');
      const result = await withExponentialBackoff(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Type Guards', () => {
    it('isRetryExhaustedError identifies RetryExhaustedError', () => {
      const error = new RetryExhaustedError(3, new Error('last'), []);
      expect(isRetryExhaustedError(error)).toBe(true);
      expect(isRetryExhaustedError(new Error('other'))).toBe(false);
    });

    it('isRetryTimeoutError identifies RetryTimeoutError', () => {
      const error = new RetryTimeoutError(5000, 3);
      expect(isRetryTimeoutError(error)).toBe(true);
      expect(isRetryTimeoutError(new Error('other'))).toBe(false);
    });
  });

  describe('Retryable Functions', () => {
    it('retryableHttpStatuses checks status codes', () => {
      const isRetryable = retryableHttpStatuses();

      expect(isRetryable({ status: 500 })).toBe(true);
      expect(isRetryable({ status: 503 })).toBe(true);
      expect(isRetryable({ status: 429 })).toBe(true);
      expect(isRetryable({ status: 400 })).toBe(false);
      expect(isRetryable({ status: 404 })).toBe(false);
    });

    it('retryableHttpStatuses uses custom statuses', () => {
      const isRetryable = retryableHttpStatuses([500, 502]);

      expect(isRetryable({ status: 500 })).toBe(true);
      expect(isRetryable({ status: 502 })).toBe(true);
      expect(isRetryable({ status: 503 })).toBe(false);
    });

    it('retryableErrors checks error types', () => {
      class RetryableError extends Error {}
      class OtherError extends Error {}

      const isRetryable = retryableErrors(RetryableError);

      expect(isRetryable(new RetryableError())).toBe(true);
      expect(isRetryable(new OtherError())).toBe(false);
      expect(isRetryable(new Error())).toBe(false);
    });

    it('nonRetryableErrors excludes error types', () => {
      class FatalError extends Error {}

      const isRetryable = nonRetryableErrors(FatalError);

      expect(isRetryable(new FatalError())).toBe(false);
      expect(isRetryable(new Error())).toBe(true);
    });

    it('allRetryable combines with AND logic', () => {
      const fn1 = vi.fn().mockReturnValue(true);
      const fn2 = vi.fn().mockReturnValue(false);

      const combined = allRetryable(fn1, fn2);
      expect(combined(new Error(), 1)).toBe(false);

      const fn3 = vi.fn().mockReturnValue(true);
      const combined2 = allRetryable(fn1, fn3);
      expect(combined2(new Error(), 1)).toBe(true);
    });

    it('anyRetryable combines with OR logic', () => {
      const fn1 = vi.fn().mockReturnValue(false);
      const fn2 = vi.fn().mockReturnValue(true);

      const combined = anyRetryable(fn1, fn2);
      expect(combined(new Error(), 1)).toBe(true);

      const fn3 = vi.fn().mockReturnValue(false);
      const combined2 = anyRetryable(fn1, fn3);
      expect(combined2(new Error(), 1)).toBe(false);
    });
  });

  describe('RetryExhaustedError', () => {
    it('has correct properties', () => {
      const lastError = new Error('last');
      const history = [{ attempt: 1, delay: 100, timestamp: Date.now() }];
      const error = new RetryExhaustedError(3, lastError, history);

      expect(error.name).toBe('RetryExhaustedError');
      expect(error.message).toContain('3 attempts');
      expect(error.attempts).toBe(3);
      expect(error.lastError).toBe(lastError);
      expect(error.history).toBe(history);
    });
  });

  describe('RetryTimeoutError', () => {
    it('has correct properties', () => {
      const error = new RetryTimeoutError(5000, 3);

      expect(error.name).toBe('RetryTimeoutError');
      expect(error.message).toContain('5000ms');
      expect(error.message).toContain('3 attempts');
      expect(error.timeout).toBe(5000);
      expect(error.attempts).toBe(3);
    });
  });
});
