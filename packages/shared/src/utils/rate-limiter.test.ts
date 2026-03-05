import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  FixedWindowRateLimiter,
  SlidingWindowRateLimiter,
  TokenBucketRateLimiter,
  createFixedWindowLimiter,
  createSlidingWindowLimiter,
  createTokenBucketLimiter,
  withRateLimit,
  withRateLimitAsync,
  formatRateLimitHeaders,
  parseRateLimit,
} from './rate-limiter';

describe('Rate Limiter Utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('FixedWindowRateLimiter', () => {
    it('allows requests within limit', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 3,
        windowMs: 1000,
      });

      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
    });

    it('blocks requests over limit', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 2,
        windowMs: 1000,
      });

      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(false);
    });

    it('resets after window expires', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(false);

      vi.advanceTimersByTime(1000);

      expect(limiter.consume().allowed).toBe(true);
    });

    it('tracks remaining requests', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 3,
        windowMs: 1000,
      });

      expect(limiter.consume().remaining).toBe(2);
      expect(limiter.consume().remaining).toBe(1);
      expect(limiter.consume().remaining).toBe(0);
    });

    it('provides retryAfter when limited', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      limiter.consume();
      const result = limiter.consume();

      expect(result.allowed).toBe(false);
      expect(result.retryAfter).toBeDefined();
      expect(result.retryAfter).toBeLessThanOrEqual(1000);
    });

    it('supports multiple keys', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      expect(limiter.consume('user1').allowed).toBe(true);
      expect(limiter.consume('user2').allowed).toBe(true);
      expect(limiter.consume('user1').allowed).toBe(false);
      expect(limiter.consume('user2').allowed).toBe(false);
    });

    it('check does not consume', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      expect(limiter.check().allowed).toBe(true);
      expect(limiter.check().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.check().allowed).toBe(false);
    });

    it('reset clears window', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      limiter.consume();
      expect(limiter.consume().allowed).toBe(false);

      limiter.reset();
      expect(limiter.consume().allowed).toBe(true);
    });

    it('clear removes all windows', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      limiter.consume('a');
      limiter.consume('b');
      limiter.clear();

      expect(limiter.consume('a').allowed).toBe(true);
      expect(limiter.consume('b').allowed).toBe(true);
    });

    it('getState returns current state', () => {
      const limiter = new FixedWindowRateLimiter({
        maxRequests: 3,
        windowMs: 1000,
      });

      limiter.consume();
      const state = limiter.getState();

      expect(state?.count).toBe(1);
    });
  });

  describe('SlidingWindowRateLimiter', () => {
    it('allows requests within limit', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 3,
        windowMs: 1000,
      });

      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
    });

    it('blocks requests over limit', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 2,
        windowMs: 1000,
      });

      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(true);
      expect(limiter.consume().allowed).toBe(false);
    });

    it('slides window as requests expire', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 2,
        windowMs: 1000,
      });

      limiter.consume(); // t=0
      vi.advanceTimersByTime(300);
      limiter.consume(); // t=300

      vi.advanceTimersByTime(800); // t=1100, first request expired

      expect(limiter.consume().allowed).toBe(true);
    });

    it('provides accurate retryAfter', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      limiter.consume(); // t=0
      vi.advanceTimersByTime(200); // t=200

      const result = limiter.consume();
      expect(result.allowed).toBe(false);
      expect(result.retryAfter).toBe(800);
    });

    it('supports multiple keys', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      expect(limiter.consume('a').allowed).toBe(true);
      expect(limiter.consume('b').allowed).toBe(true);
    });

    it('reset clears window', () => {
      const limiter = new SlidingWindowRateLimiter({
        maxRequests: 1,
        windowMs: 1000,
      });

      limiter.consume();
      limiter.reset();
      expect(limiter.consume().allowed).toBe(true);
    });
  });

  describe('TokenBucketRateLimiter', () => {
    it('allows burst up to bucket size', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 5,
        refillRate: 1,
        refillInterval: 1000,
      });

      for (let i = 0; i < 5; i++) {
        expect(limiter.consume().allowed).toBe(true);
      }
      expect(limiter.consume().allowed).toBe(false);
    });

    it('refills tokens over time', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 2,
        refillRate: 1,
        refillInterval: 1000,
      });

      limiter.consume();
      limiter.consume();
      expect(limiter.consume().allowed).toBe(false);

      vi.advanceTimersByTime(1000);
      expect(limiter.consume().allowed).toBe(true);
    });

    it('does not exceed bucket size', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 3,
        refillRate: 2,
        refillInterval: 1000,
      });

      vi.advanceTimersByTime(5000); // Would add 10 tokens

      expect(limiter.getTokens()).toBe(3);
    });

    it('supports consuming multiple tokens', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 5,
        refillRate: 1,
        refillInterval: 1000,
      });

      expect(limiter.consume('default', 3).allowed).toBe(true);
      expect(limiter.getTokens()).toBe(2);
      expect(limiter.consume('default', 3).allowed).toBe(false);
    });

    it('provides retryAfter for token refill', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 1,
        refillRate: 1,
        refillInterval: 1000,
      });

      limiter.consume();
      const result = limiter.check('default', 2);

      expect(result.allowed).toBe(false);
      expect(result.retryAfter).toBe(2000); // Need 2 tokens, 1 per second
    });

    it('reset restores full bucket', () => {
      const limiter = new TokenBucketRateLimiter({
        bucketSize: 5,
        refillRate: 1,
        refillInterval: 1000,
      });

      for (let i = 0; i < 5; i++) {
        limiter.consume();
      }
      expect(limiter.getTokens()).toBe(0);

      limiter.reset();
      expect(limiter.getTokens()).toBe(5);
    });
  });

  describe('Factory Functions', () => {
    it('createFixedWindowLimiter creates limiter', () => {
      const limiter = createFixedWindowLimiter({ maxRequests: 10, windowMs: 1000 });
      expect(limiter).toBeInstanceOf(FixedWindowRateLimiter);
    });

    it('createSlidingWindowLimiter creates limiter', () => {
      const limiter = createSlidingWindowLimiter({ maxRequests: 10, windowMs: 1000 });
      expect(limiter).toBeInstanceOf(SlidingWindowRateLimiter);
    });

    it('createTokenBucketLimiter creates limiter', () => {
      const limiter = createTokenBucketLimiter({
        bucketSize: 10,
        refillRate: 1,
        refillInterval: 1000,
      });
      expect(limiter).toBeInstanceOf(TokenBucketRateLimiter);
    });
  });

  describe('withRateLimit', () => {
    it('wraps function with rate limiting', () => {
      const limiter = createFixedWindowLimiter({ maxRequests: 2, windowMs: 1000 });
      const fn = vi.fn((n: number) => n * 2);
      const limited = withRateLimit(fn, limiter);

      expect(limited(5)).toBe(10);
      expect(limited(10)).toBe(20);
      expect(limited(15)).toBeNull();
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('supports custom key function', () => {
      const limiter = createFixedWindowLimiter({ maxRequests: 1, windowMs: 1000 });
      const fn = vi.fn((userId: string) => `Hello ${userId}`);
      const limited = withRateLimit(fn, limiter, {
        key: (userId) => userId,
      });

      expect(limited('user1')).toBe('Hello user1');
      expect(limited('user2')).toBe('Hello user2');
      expect(limited('user1')).toBeNull();
    });

    it('calls onLimited when rate limited', () => {
      const limiter = createFixedWindowLimiter({ maxRequests: 1, windowMs: 1000 });
      const onLimited = vi.fn();
      const fn = vi.fn(() => 'result');
      const limited = withRateLimit(fn, limiter, { onLimited });

      limited();
      limited();

      expect(onLimited).toHaveBeenCalledTimes(1);
      expect(onLimited.mock.calls[0][0].allowed).toBe(false);
    });
  });

  describe('withRateLimitAsync', () => {
    it('wraps async function with rate limiting', async () => {
      vi.useRealTimers(); // Need real timers for async

      const limiter = createFixedWindowLimiter({ maxRequests: 2, windowMs: 1000 });
      const fn = vi.fn(async (n: number) => n * 2);
      const limited = withRateLimitAsync(fn, limiter);

      expect(await limited(5)).toBe(10);
      expect(await limited(10)).toBe(20);
      expect(await limited(15)).toBeNull();
    });

    it('waits when waitOnLimit is true', async () => {
      vi.useRealTimers();

      const limiter = createFixedWindowLimiter({ maxRequests: 1, windowMs: 50 });
      const fn = vi.fn(async () => 'result');
      const limited = withRateLimitAsync(fn, limiter, { waitOnLimit: true });

      const start = Date.now();
      await limited();
      await limited();
      const elapsed = Date.now() - start;

      expect(fn).toHaveBeenCalledTimes(2);
      expect(elapsed).toBeGreaterThanOrEqual(40);
    });
  });

  describe('formatRateLimitHeaders', () => {
    it('formats headers correctly', () => {
      const result = {
        allowed: true,
        remaining: 5,
        resetAt: 1700000000000,
      };

      const headers = formatRateLimitHeaders(result);

      expect(headers['X-RateLimit-Remaining']).toBe('5');
      expect(headers['X-RateLimit-Reset']).toBe('1700000000');
    });

    it('includes Retry-After when rate limited', () => {
      const result = {
        allowed: false,
        remaining: 0,
        resetAt: 1700000000000,
        retryAfter: 5000,
      };

      const headers = formatRateLimitHeaders(result);

      expect(headers['Retry-After']).toBe('5');
    });
  });

  describe('parseRateLimit', () => {
    it('parses per-second limits', () => {
      const result = parseRateLimit('10/second');
      expect(result).toEqual({ maxRequests: 10, windowMs: 1000 });
    });

    it('parses per-minute limits', () => {
      const result = parseRateLimit('100/minute');
      expect(result).toEqual({ maxRequests: 100, windowMs: 60000 });
    });

    it('parses per-hour limits', () => {
      const result = parseRateLimit('1000/hour');
      expect(result).toEqual({ maxRequests: 1000, windowMs: 3600000 });
    });

    it('parses per-day limits', () => {
      const result = parseRateLimit('10000/day');
      expect(result).toEqual({ maxRequests: 10000, windowMs: 86400000 });
    });

    it('returns null for invalid format', () => {
      expect(parseRateLimit('invalid')).toBeNull();
      expect(parseRateLimit('100')).toBeNull();
      expect(parseRateLimit('100/week')).toBeNull();
    });

    it('is case insensitive', () => {
      expect(parseRateLimit('100/MINUTE')).toEqual({ maxRequests: 100, windowMs: 60000 });
    });
  });
});
