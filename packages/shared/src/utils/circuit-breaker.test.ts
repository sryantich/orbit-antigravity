import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  CircuitBreaker,
  CircuitBreakerRegistry,
  CircuitOpenError,
  CircuitTimeoutError,
  createCircuitBreaker,
  createCircuitBreakerRegistry,
  withCircuitBreaker,
  withCircuitBreakerSync,
  isCircuitOpenError,
  isCircuitTimeoutError,
  excludeErrors,
  httpStatusFailure,
} from './circuit-breaker';

describe('Circuit Breaker Utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('CircuitBreaker', () => {
    it('starts in closed state', () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      expect(breaker.getState()).toBe('closed');
    });

    it('allows calls when closed', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const result = await breaker.call(async () => 'success');
      expect(result).toBe('success');
    });

    it('opens after failure threshold', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 2,
        resetTimeout: 1000,
      });

      // Fail twice
      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();

      expect(breaker.getState()).toBe('open');
    });

    it('rejects calls when open', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();

      await expect(breaker.call(async () => 'success')).rejects.toThrow(CircuitOpenError);
    });

    it('transitions to half-open after reset timeout', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('open');

      vi.advanceTimersByTime(1000);

      expect(breaker.getState()).toBe('half-open');
    });

    it('closes after success in half-open', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        successThreshold: 1,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      vi.advanceTimersByTime(1000);

      await breaker.call(async () => 'success');
      expect(breaker.getState()).toBe('closed');
    });

    it('reopens on failure in half-open', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      vi.advanceTimersByTime(1000);
      expect(breaker.getState()).toBe('half-open');

      await expect(
        breaker.call(async () => {
          throw new Error('fail again');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('open');
    });

    it('requires successThreshold successes to close', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        successThreshold: 3,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      vi.advanceTimersByTime(1000);

      await breaker.call(async () => 'success1');
      expect(breaker.getState()).toBe('half-open');

      await breaker.call(async () => 'success2');
      expect(breaker.getState()).toBe('half-open');

      await breaker.call(async () => 'success3');
      expect(breaker.getState()).toBe('closed');
    });

    it('calls onStateChange callback', async () => {
      const onStateChange = vi.fn();
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        onStateChange,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();

      expect(onStateChange).toHaveBeenCalledWith('closed', 'open');
    });

    it('uses custom isFailure function', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        isFailure: (error) => (error as Error).message !== 'expected',
      });

      // This error should not count as failure
      await expect(
        breaker.call(async () => {
          throw new Error('expected');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('closed');

      // This error should count
      await expect(
        breaker.call(async () => {
          throw new Error('unexpected');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('open');
    });

    it('tracks statistics', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 5,
        resetTimeout: 1000,
      });

      await breaker.call(async () => 'success');
      await breaker.call(async () => 'success');
      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();

      const stats = breaker.getStats();
      expect(stats.totalCalls).toBe(3);
      expect(stats.successes).toBe(0); // Reset on failure
      expect(stats.failures).toBe(1);
      expect(stats.state).toBe('closed');
    });

    it('isCallAllowed returns correct value', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      expect(breaker.isCallAllowed()).toBe(true);

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      expect(breaker.isCallAllowed()).toBe(false);

      vi.advanceTimersByTime(1000);
      expect(breaker.isCallAllowed()).toBe(true);
    });

    it('manual open works', () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 5,
        resetTimeout: 1000,
      });

      breaker.open();
      expect(breaker.getState()).toBe('open');
    });

    it('manual close works', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('open');

      breaker.close();
      expect(breaker.getState()).toBe('closed');
    });

    it('reset clears all state', async () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      breaker.reset();

      const stats = breaker.getStats();
      expect(stats.state).toBe('closed');
      expect(stats.failures).toBe(0);
      expect(stats.successes).toBe(0);
      expect(stats.totalCalls).toBe(0);
    });

    it('callSync works for sync functions', () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 2,
        resetTimeout: 1000,
      });

      const result = breaker.callSync(() => 'sync result');
      expect(result).toBe('sync result');
    });

    it('callSync throws when open', () => {
      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      expect(() =>
        breaker.callSync(() => {
          throw new Error('fail');
        })
      ).toThrow();
      expect(() => breaker.callSync(() => 'success')).toThrow(CircuitOpenError);
    });
  });

  describe('Circuit Breaker with Timeout', () => {
    it('times out slow calls', async () => {
      vi.useRealTimers(); // Need real timers for timeout

      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        callTimeout: 50,
      });

      await expect(
        breaker.call(async () => {
          await new Promise((r) => setTimeout(r, 100));
          return 'slow';
        })
      ).rejects.toThrow(CircuitTimeoutError);
    });

    it('completes fast calls', async () => {
      vi.useRealTimers();

      const breaker = new CircuitBreaker({
        failureThreshold: 1,
        resetTimeout: 1000,
        callTimeout: 100,
      });

      const result = await breaker.call(async () => {
        await new Promise((r) => setTimeout(r, 10));
        return 'fast';
      });

      expect(result).toBe('fast');
    });
  });

  describe('CircuitBreakerRegistry', () => {
    it('creates and returns circuit breakers', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const breaker = registry.get('service-a');
      expect(breaker).toBeInstanceOf(CircuitBreaker);
    });

    it('returns same breaker for same name', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const breaker1 = registry.get('service-a');
      const breaker2 = registry.get('service-a');

      expect(breaker1).toBe(breaker2);
    });

    it('allows custom options per breaker', async () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const breaker = registry.get('critical', { failureThreshold: 1 });

      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();
      expect(breaker.getState()).toBe('open');
    });

    it('has checks existence', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      expect(registry.has('unknown')).toBe(false);
      registry.get('known');
      expect(registry.has('known')).toBe(true);
    });

    it('remove deletes breaker', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      registry.get('service');
      expect(registry.remove('service')).toBe(true);
      expect(registry.has('service')).toBe(false);
    });

    it('names returns all breaker names', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      registry.get('a');
      registry.get('b');
      registry.get('c');

      const names = registry.names();
      expect(names).toContain('a');
      expect(names).toContain('b');
      expect(names).toContain('c');
    });

    it('getAllStats returns stats for all breakers', async () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const a = registry.get('a');
      registry.get('b'); // Create breaker 'b' without storing reference

      await a.call(async () => 'success');

      const stats = registry.getAllStats();
      expect(stats.a.totalCalls).toBe(1);
      expect(stats.b.totalCalls).toBe(0);
    });

    it('resetAll resets all breakers', async () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 1,
        resetTimeout: 1000,
      });

      const breaker = registry.get('service');
      await expect(
        breaker.call(async () => {
          throw new Error('fail');
        })
      ).rejects.toThrow();

      registry.resetAll();
      expect(breaker.getState()).toBe('closed');
    });

    it('clear removes all breakers', () => {
      const registry = new CircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      registry.get('a');
      registry.get('b');
      registry.clear();

      expect(registry.names()).toHaveLength(0);
    });
  });

  describe('Factory Functions', () => {
    it('createCircuitBreaker creates breaker', () => {
      const breaker = createCircuitBreaker({
        failureThreshold: 3,
        resetTimeout: 1000,
      });
      expect(breaker).toBeInstanceOf(CircuitBreaker);
    });

    it('createCircuitBreakerRegistry creates registry', () => {
      const registry = createCircuitBreakerRegistry({
        failureThreshold: 3,
        resetTimeout: 1000,
      });
      expect(registry).toBeInstanceOf(CircuitBreakerRegistry);
    });
  });

  describe('Wrapper Functions', () => {
    it('withCircuitBreaker wraps async function', async () => {
      const breaker = createCircuitBreaker({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const fn = async (n: number) => n * 2;
      const wrapped = withCircuitBreaker(fn, breaker);

      expect(await wrapped(5)).toBe(10);
    });

    it('withCircuitBreakerSync wraps sync function', () => {
      const breaker = createCircuitBreaker({
        failureThreshold: 3,
        resetTimeout: 1000,
      });

      const fn = (n: number) => n * 2;
      const wrapped = withCircuitBreakerSync(fn, breaker);

      expect(wrapped(5)).toBe(10);
    });
  });

  describe('Error Type Guards', () => {
    it('isCircuitOpenError identifies CircuitOpenError', () => {
      const error = new CircuitOpenError(Date.now() + 1000);
      expect(isCircuitOpenError(error)).toBe(true);
      expect(isCircuitOpenError(new Error('other'))).toBe(false);
    });

    it('isCircuitTimeoutError identifies CircuitTimeoutError', () => {
      const error = new CircuitTimeoutError(1000);
      expect(isCircuitTimeoutError(error)).toBe(true);
      expect(isCircuitTimeoutError(new Error('other'))).toBe(false);
    });
  });

  describe('Utility Functions', () => {
    it('excludeErrors creates filter for error types', () => {
      class ExpectedError extends Error {}
      class UnexpectedError extends Error {}

      const isFailure = excludeErrors(ExpectedError);

      expect(isFailure(new ExpectedError())).toBe(false);
      expect(isFailure(new UnexpectedError())).toBe(true);
      expect(isFailure(new Error())).toBe(true);
    });

    it('httpStatusFailure creates filter for status codes', () => {
      const isFailure = httpStatusFailure([500, 503]);

      expect(isFailure({ status: 500 })).toBe(true);
      expect(isFailure({ status: 503 })).toBe(true);
      expect(isFailure({ status: 404 })).toBe(false);
      expect(isFailure(new Error())).toBe(true);
    });

    it('httpStatusFailure uses defaults', () => {
      const isFailure = httpStatusFailure();

      expect(isFailure({ status: 500 })).toBe(true);
      expect(isFailure({ status: 502 })).toBe(true);
      expect(isFailure({ status: 400 })).toBe(false);
    });
  });

  describe('CircuitOpenError', () => {
    it('has correct properties', () => {
      const resetAt = Date.now() + 5000;
      const error = new CircuitOpenError(resetAt);

      expect(error.name).toBe('CircuitOpenError');
      expect(error.message).toBe('Circuit breaker is open');
      expect(error.resetAt).toBe(resetAt);
    });
  });

  describe('CircuitTimeoutError', () => {
    it('has correct properties', () => {
      const error = new CircuitTimeoutError(5000);

      expect(error.name).toBe('CircuitTimeoutError');
      expect(error.message).toContain('5000ms');
    });
  });
});
