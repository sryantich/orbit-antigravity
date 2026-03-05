/**
 * Rate limiting utilities
 */

// ============================================
// Types
// ============================================

export interface RateLimiterOptions {
  /** Maximum number of requests allowed in the window */
  maxRequests: number;
  /** Time window in milliseconds */
  windowMs: number;
  /** Optional key function for per-key limiting */
  keyFn?: (request: unknown) => string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfter?: number;
}

export interface RateLimiterState {
  count: number;
  windowStart: number;
}

// ============================================
// Fixed Window Rate Limiter
// ============================================

/**
 * Fixed window rate limiter
 * Simple but may allow bursts at window boundaries
 */
export class FixedWindowRateLimiter {
  private windows = new Map<string, RateLimiterState>();
  private maxRequests: number;
  private windowMs: number;

  constructor(options: RateLimiterOptions) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  /**
   * Check if a request is allowed
   */
  check(key: string = 'default'): RateLimitResult {
    const now = Date.now();
    let state = this.windows.get(key);

    // Start new window if none exists or current expired
    if (!state || now - state.windowStart >= this.windowMs) {
      state = { count: 0, windowStart: now };
      this.windows.set(key, state);
    }

    const resetAt = state.windowStart + this.windowMs;
    const remaining = Math.max(0, this.maxRequests - state.count);

    if (state.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfter: resetAt - now,
      };
    }

    return {
      allowed: true,
      remaining: remaining - 1,
      resetAt,
    };
  }

  /**
   * Consume a request slot
   */
  consume(key: string = 'default'): RateLimitResult {
    const result = this.check(key);
    if (result.allowed) {
      const state = this.windows.get(key)!;
      state.count++;
    }
    return result;
  }

  /**
   * Reset a key's window
   */
  reset(key: string = 'default'): void {
    this.windows.delete(key);
  }

  /**
   * Clear all windows
   */
  clear(): void {
    this.windows.clear();
  }

  /**
   * Get current state for a key
   */
  getState(key: string = 'default'): RateLimiterState | undefined {
    return this.windows.get(key);
  }
}

// ============================================
// Sliding Window Rate Limiter
// ============================================

interface SlidingWindowState {
  timestamps: number[];
}

/**
 * Sliding window rate limiter
 * More accurate but uses more memory
 */
export class SlidingWindowRateLimiter {
  private windows = new Map<string, SlidingWindowState>();
  private maxRequests: number;
  private windowMs: number;

  constructor(options: RateLimiterOptions) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  /**
   * Clean up old timestamps
   */
  private cleanup(state: SlidingWindowState, now: number): void {
    const cutoff = now - this.windowMs;
    state.timestamps = state.timestamps.filter((t) => t > cutoff);
  }

  /**
   * Check if a request is allowed
   */
  check(key: string = 'default'): RateLimitResult {
    const now = Date.now();
    let state = this.windows.get(key);

    if (!state) {
      state = { timestamps: [] };
      this.windows.set(key, state);
    }

    this.cleanup(state, now);

    const remaining = Math.max(0, this.maxRequests - state.timestamps.length);
    const resetAt =
      state.timestamps.length > 0 ? state.timestamps[0] + this.windowMs : now + this.windowMs;

    if (state.timestamps.length >= this.maxRequests) {
      const oldestTimestamp = state.timestamps[0];
      const retryAfter = oldestTimestamp + this.windowMs - now;
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfter: Math.max(0, retryAfter),
      };
    }

    return {
      allowed: true,
      remaining: remaining - 1,
      resetAt,
    };
  }

  /**
   * Consume a request slot
   */
  consume(key: string = 'default'): RateLimitResult {
    const now = Date.now();
    let state = this.windows.get(key);

    if (!state) {
      state = { timestamps: [] };
      this.windows.set(key, state);
    }

    this.cleanup(state, now);

    const remaining = Math.max(0, this.maxRequests - state.timestamps.length);
    const resetAt =
      state.timestamps.length > 0 ? state.timestamps[0] + this.windowMs : now + this.windowMs;

    if (state.timestamps.length >= this.maxRequests) {
      const oldestTimestamp = state.timestamps[0];
      const retryAfter = oldestTimestamp + this.windowMs - now;
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfter: Math.max(0, retryAfter),
      };
    }

    state.timestamps.push(now);

    return {
      allowed: true,
      remaining: remaining - 1,
      resetAt,
    };
  }

  /**
   * Reset a key's window
   */
  reset(key: string = 'default'): void {
    this.windows.delete(key);
  }

  /**
   * Clear all windows
   */
  clear(): void {
    this.windows.clear();
  }
}

// ============================================
// Token Bucket Rate Limiter
// ============================================

interface TokenBucketState {
  tokens: number;
  lastRefill: number;
}

export interface TokenBucketOptions {
  /** Maximum tokens in bucket */
  bucketSize: number;
  /** Tokens added per interval */
  refillRate: number;
  /** Refill interval in milliseconds */
  refillInterval: number;
}

/**
 * Token bucket rate limiter
 * Allows bursts up to bucket size, then rate-limited
 */
export class TokenBucketRateLimiter {
  private buckets = new Map<string, TokenBucketState>();
  private bucketSize: number;
  private refillRate: number;
  private refillInterval: number;

  constructor(options: TokenBucketOptions) {
    this.bucketSize = options.bucketSize;
    this.refillRate = options.refillRate;
    this.refillInterval = options.refillInterval;
  }

  /**
   * Refill tokens based on elapsed time
   */
  private refill(state: TokenBucketState, now: number): void {
    const elapsed = now - state.lastRefill;
    const intervals = Math.floor(elapsed / this.refillInterval);

    if (intervals > 0) {
      state.tokens = Math.min(this.bucketSize, state.tokens + intervals * this.refillRate);
      state.lastRefill = state.lastRefill + intervals * this.refillInterval;
    }
  }

  /**
   * Check if a request is allowed
   */
  check(key: string = 'default', tokens: number = 1): RateLimitResult {
    const now = Date.now();
    let state = this.buckets.get(key);

    if (!state) {
      state = { tokens: this.bucketSize, lastRefill: now };
      this.buckets.set(key, state);
    }

    this.refill(state, now);

    if (state.tokens < tokens) {
      const tokensNeeded = tokens - state.tokens;
      const intervalsNeeded = Math.ceil(tokensNeeded / this.refillRate);
      const retryAfter = intervalsNeeded * this.refillInterval;

      return {
        allowed: false,
        remaining: Math.floor(state.tokens),
        resetAt: now + retryAfter,
        retryAfter,
      };
    }

    return {
      allowed: true,
      remaining: Math.floor(state.tokens) - tokens,
      resetAt: now + this.refillInterval,
    };
  }

  /**
   * Consume tokens
   */
  consume(key: string = 'default', tokens: number = 1): RateLimitResult {
    const result = this.check(key, tokens);
    if (result.allowed) {
      const state = this.buckets.get(key)!;
      state.tokens -= tokens;
    }
    return result;
  }

  /**
   * Reset a key's bucket
   */
  reset(key: string = 'default'): void {
    this.buckets.delete(key);
  }

  /**
   * Clear all buckets
   */
  clear(): void {
    this.buckets.clear();
  }

  /**
   * Get current token count
   */
  getTokens(key: string = 'default'): number {
    const now = Date.now();
    const state = this.buckets.get(key);

    if (!state) {
      return this.bucketSize;
    }

    this.refill(state, now);
    return Math.floor(state.tokens);
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a fixed window rate limiter
 */
export function createFixedWindowLimiter(options: RateLimiterOptions): FixedWindowRateLimiter {
  return new FixedWindowRateLimiter(options);
}

/**
 * Create a sliding window rate limiter
 */
export function createSlidingWindowLimiter(options: RateLimiterOptions): SlidingWindowRateLimiter {
  return new SlidingWindowRateLimiter(options);
}

/**
 * Create a token bucket rate limiter
 */
export function createTokenBucketLimiter(options: TokenBucketOptions): TokenBucketRateLimiter {
  return new TokenBucketRateLimiter(options);
}

// ============================================
// Decorator/Wrapper Functions
// ============================================

/**
 * Wrap a function with rate limiting
 */
export function withRateLimit<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limiter: FixedWindowRateLimiter | SlidingWindowRateLimiter | TokenBucketRateLimiter,
  options?: {
    key?: string | ((...args: Parameters<T>) => string);
    onLimited?: (result: RateLimitResult) => void;
  }
): (...args: Parameters<T>) => ReturnType<T> | null {
  return (...args: Parameters<T>): ReturnType<T> | null => {
    const key =
      typeof options?.key === 'function' ? options.key(...args) : (options?.key ?? 'default');

    const result = limiter.consume(key);

    if (!result.allowed) {
      options?.onLimited?.(result);
      return null;
    }

    return fn(...args) as ReturnType<T>;
  };
}

/**
 * Wrap an async function with rate limiting
 */
export function withRateLimitAsync<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  limiter: FixedWindowRateLimiter | SlidingWindowRateLimiter | TokenBucketRateLimiter,
  options?: {
    key?: string | ((...args: Parameters<T>) => string);
    onLimited?: (result: RateLimitResult) => void;
    waitOnLimit?: boolean;
  }
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>> | null> {
  return async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>> | null> => {
    const key =
      typeof options?.key === 'function' ? options.key(...args) : (options?.key ?? 'default');

    let result = limiter.consume(key);

    if (!result.allowed) {
      if (options?.waitOnLimit && result.retryAfter) {
        await new Promise((resolve) => setTimeout(resolve, result.retryAfter));
        result = limiter.consume(key);
      }

      if (!result.allowed) {
        options?.onLimited?.(result);
        return null;
      }
    }

    return fn(...args) as Promise<Awaited<ReturnType<T>>>;
  };
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format rate limit headers for HTTP responses
 */
export function formatRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
  };

  if (result.retryAfter !== undefined) {
    headers['Retry-After'] = String(Math.ceil(result.retryAfter / 1000));
  }

  return headers;
}

/**
 * Parse rate limit from common formats
 */
export function parseRateLimit(limit: string): RateLimiterOptions | null {
  // Format: "100/minute", "1000/hour", "10/second"
  const match = limit.match(/^(\d+)\/(second|minute|hour|day)$/i);
  if (!match) return null;

  const maxRequests = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();

  const unitMs: Record<string, number> = {
    second: 1000,
    minute: 60 * 1000,
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
  };

  return {
    maxRequests,
    windowMs: unitMs[unit],
  };
}
