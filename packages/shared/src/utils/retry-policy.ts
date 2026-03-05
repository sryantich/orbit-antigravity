/**
 * Retry policy utilities with exponential backoff and jitter
 */

// ============================================
// Types
// ============================================

export type BackoffStrategy = 'fixed' | 'linear' | 'exponential' | 'fibonacci';

export interface RetryPolicyOptions {
  /** Maximum number of retry attempts */
  maxAttempts: number;
  /** Initial delay in milliseconds */
  initialDelay: number;
  /** Maximum delay in milliseconds */
  maxDelay?: number;
  /** Backoff strategy */
  strategy?: BackoffStrategy;
  /** Multiplier for exponential/linear backoff */
  multiplier?: number;
  /** Add randomness to delays (0-1, where 1 = full jitter) */
  jitter?: number;
  /** Function to determine if error is retryable */
  isRetryable?: (error: unknown, attempt: number) => boolean;
  /** Callback before each retry */
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
  /** Timeout for each attempt in milliseconds */
  attemptTimeout?: number;
  /** Total timeout across all attempts in milliseconds */
  totalTimeout?: number;
}

export interface RetryResult<T> {
  success: boolean;
  value?: T;
  error?: unknown;
  attempts: number;
  totalTime: number;
  lastDelay: number;
}

export interface RetryAttempt {
  attempt: number;
  delay: number;
  timestamp: number;
  error?: unknown;
}

// ============================================
// Errors
// ============================================

export class RetryExhaustedError extends Error {
  readonly attempts: number;
  readonly lastError: unknown;
  readonly history: RetryAttempt[];

  constructor(attempts: number, lastError: unknown, history: RetryAttempt[]) {
    super(`Retry exhausted after ${attempts} attempts`);
    this.name = 'RetryExhaustedError';
    this.attempts = attempts;
    this.lastError = lastError;
    this.history = history;
  }
}

export class RetryTimeoutError extends Error {
  readonly timeout: number;
  readonly attempts: number;

  constructor(timeout: number, attempts: number) {
    super(`Retry timed out after ${timeout}ms (${attempts} attempts)`);
    this.name = 'RetryTimeoutError';
    this.timeout = timeout;
    this.attempts = attempts;
  }
}

// ============================================
// Backoff Strategies
// ============================================

/**
 * Calculate delay using fixed strategy
 */
export function fixedBackoff(initialDelay: number): number {
  return initialDelay;
}

/**
 * Calculate delay using linear strategy
 */
export function linearBackoff(
  initialDelay: number,
  attempt: number,
  multiplier: number = 1
): number {
  return initialDelay + (attempt - 1) * initialDelay * multiplier;
}

/**
 * Calculate delay using exponential strategy
 */
export function exponentialBackoff(
  initialDelay: number,
  attempt: number,
  multiplier: number = 2
): number {
  return initialDelay * Math.pow(multiplier, attempt - 1);
}

/**
 * Calculate delay using fibonacci strategy
 */
export function fibonacciBackoff(initialDelay: number, attempt: number): number {
  if (attempt <= 2) return initialDelay;

  let a = 1,
    b = 1;
  for (let i = 3; i <= attempt; i++) {
    const temp = a + b;
    a = b;
    b = temp;
  }
  return initialDelay * b;
}

/**
 * Apply jitter to a delay value
 */
export function applyJitter(delay: number, jitter: number): number {
  if (jitter <= 0) return delay;
  const jitterAmount = delay * jitter * Math.random();
  return Math.round(delay - jitterAmount / 2 + jitterAmount * Math.random());
}

/**
 * Apply full jitter (delay between 0 and calculated delay)
 */
export function applyFullJitter(delay: number): number {
  return Math.round(delay * Math.random());
}

/**
 * Apply equal jitter (delay between half and full calculated delay)
 */
export function applyEqualJitter(delay: number): number {
  return Math.round(delay / 2 + (delay / 2) * Math.random());
}

/**
 * Apply decorrelated jitter
 */
export function applyDecorrelatedJitter(
  initialDelay: number,
  previousDelay: number,
  maxDelay: number
): number {
  const delay = Math.random() * (previousDelay * 3 - initialDelay) + initialDelay;
  return Math.min(maxDelay, Math.round(delay));
}

// ============================================
// Retry Policy
// ============================================

/**
 * Calculate delay for a given attempt
 */
export function calculateDelay(options: RetryPolicyOptions, attempt: number): number {
  const { initialDelay, maxDelay = Infinity, strategy = 'exponential', multiplier = 2 } = options;

  let delay: number;

  switch (strategy) {
    case 'fixed':
      delay = fixedBackoff(initialDelay);
      break;
    case 'linear':
      delay = linearBackoff(initialDelay, attempt, multiplier);
      break;
    case 'exponential':
      delay = exponentialBackoff(initialDelay, attempt, multiplier);
      break;
    case 'fibonacci':
      delay = fibonacciBackoff(initialDelay, attempt);
      break;
    default:
      delay = exponentialBackoff(initialDelay, attempt, multiplier);
  }

  // Apply max delay cap
  delay = Math.min(delay, maxDelay);

  // Apply jitter if configured
  if (options.jitter && options.jitter > 0) {
    delay = applyJitter(delay, options.jitter);
  }

  return Math.max(0, Math.round(delay));
}

/**
 * Create a retry policy that can be executed
 */
export class RetryPolicy {
  private readonly options: Required<
    Pick<
      RetryPolicyOptions,
      'maxAttempts' | 'initialDelay' | 'maxDelay' | 'strategy' | 'multiplier'
    >
  > &
    RetryPolicyOptions;

  constructor(options: RetryPolicyOptions) {
    this.options = {
      maxDelay: Infinity,
      strategy: 'exponential',
      multiplier: 2,
      jitter: 0,
      ...options,
    };
  }

  /**
   * Execute a function with retry policy
   */
  async execute<T>(fn: (attempt: number) => Promise<T>): Promise<T> {
    const { maxAttempts, isRetryable, onRetry, attemptTimeout, totalTimeout } = this.options;

    const startTime = Date.now();
    const history: RetryAttempt[] = [];
    let lastError: unknown;
    let lastDelay = 0;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      // Check total timeout
      if (totalTimeout && Date.now() - startTime >= totalTimeout) {
        throw new RetryTimeoutError(totalTimeout, attempt - 1);
      }

      const attemptStart = Date.now();

      try {
        // Execute with optional attempt timeout
        const result = attemptTimeout
          ? await this.withTimeout(fn(attempt), attemptTimeout)
          : await fn(attempt);

        return result;
      } catch (error) {
        lastError = error;

        history.push({
          attempt,
          delay: lastDelay,
          timestamp: attemptStart,
          error,
        });

        // Check if we should retry
        if (attempt >= maxAttempts) {
          break;
        }

        // Check if error is retryable
        if (isRetryable && !isRetryable(error, attempt)) {
          break;
        }

        // Calculate delay for next attempt
        lastDelay = calculateDelay(this.options, attempt);

        // Check if delay would exceed total timeout
        if (totalTimeout) {
          const elapsed = Date.now() - startTime;
          if (elapsed + lastDelay >= totalTimeout) {
            throw new RetryTimeoutError(totalTimeout, attempt);
          }
        }

        // Notify retry callback
        onRetry?.(error, attempt, lastDelay);

        // Wait before retry
        await this.sleep(lastDelay);
      }
    }

    throw new RetryExhaustedError(history.length, lastError, history);
  }

  /**
   * Execute and return detailed result instead of throwing
   */
  async executeWithResult<T>(fn: (attempt: number) => Promise<T>): Promise<RetryResult<T>> {
    const startTime = Date.now();

    try {
      const value = await this.execute(fn);
      return {
        success: true,
        value,
        attempts: 1, // Will be updated if retried
        totalTime: Date.now() - startTime,
        lastDelay: 0,
      };
    } catch (error) {
      if (error instanceof RetryExhaustedError) {
        return {
          success: false,
          error: error.lastError,
          attempts: error.attempts,
          totalTime: Date.now() - startTime,
          lastDelay: error.history[error.history.length - 1]?.delay ?? 0,
        };
      }
      if (error instanceof RetryTimeoutError) {
        return {
          success: false,
          error,
          attempts: error.attempts,
          totalTime: Date.now() - startTime,
          lastDelay: 0,
        };
      }
      throw error;
    }
  }

  /**
   * Get the delay sequence for all attempts
   */
  getDelaySequence(): number[] {
    const delays: number[] = [];
    for (let i = 1; i <= this.options.maxAttempts; i++) {
      delays.push(calculateDelay(this.options, i));
    }
    return delays;
  }

  /**
   * Get total maximum time for all retries
   */
  getMaxTotalTime(): number {
    return this.getDelaySequence().reduce((sum, delay) => sum + delay, 0);
  }

  private async withTimeout<T>(promise: Promise<T>, timeout: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Attempt timed out after ${timeout}ms`)), timeout)
      ),
    ]);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a retry policy
 */
export function createRetryPolicy(options: RetryPolicyOptions): RetryPolicy {
  return new RetryPolicy(options);
}

/**
 * Create a retry policy with exponential backoff
 */
export function createExponentialBackoff(
  maxAttempts: number,
  initialDelay: number,
  options?: Partial<RetryPolicyOptions>
): RetryPolicy {
  return new RetryPolicy({
    maxAttempts,
    initialDelay,
    strategy: 'exponential',
    multiplier: 2,
    ...options,
  });
}

/**
 * Create a retry policy with exponential backoff and full jitter
 */
export function createExponentialBackoffWithJitter(
  maxAttempts: number,
  initialDelay: number,
  options?: Partial<RetryPolicyOptions>
): RetryPolicy {
  return new RetryPolicy({
    maxAttempts,
    initialDelay,
    strategy: 'exponential',
    multiplier: 2,
    jitter: 1,
    ...options,
  });
}

/**
 * Create a retry policy with fixed delays
 */
export function createFixedRetry(
  maxAttempts: number,
  delay: number,
  options?: Partial<RetryPolicyOptions>
): RetryPolicy {
  return new RetryPolicy({
    maxAttempts,
    initialDelay: delay,
    strategy: 'fixed',
    ...options,
  });
}

/**
 * Create a retry policy with linear backoff
 */
export function createLinearBackoff(
  maxAttempts: number,
  initialDelay: number,
  options?: Partial<RetryPolicyOptions>
): RetryPolicy {
  return new RetryPolicy({
    maxAttempts,
    initialDelay,
    strategy: 'linear',
    multiplier: 1,
    ...options,
  });
}

// ============================================
// Wrapper Functions
// ============================================

/**
 * Execute a function with retry
 */
export async function withRetryPolicy<T>(
  fn: (attempt: number) => Promise<T>,
  options: RetryPolicyOptions
): Promise<T> {
  const policy = createRetryPolicy(options);
  return policy.execute(fn);
}

/**
 * Execute a function with simple exponential backoff
 */
export async function withExponentialBackoff<T>(
  fn: (attempt: number) => Promise<T>,
  maxAttempts: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  const policy = createExponentialBackoff(maxAttempts, initialDelay);
  return policy.execute(fn);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Check if error is a RetryExhaustedError
 */
export function isRetryExhaustedError(error: unknown): error is RetryExhaustedError {
  return error instanceof RetryExhaustedError;
}

/**
 * Check if error is a RetryTimeoutError
 */
export function isRetryTimeoutError(error: unknown): error is RetryTimeoutError {
  return error instanceof RetryTimeoutError;
}

/**
 * Create an isRetryable function for HTTP status codes
 */
export function retryableHttpStatuses(
  statuses: number[] = [408, 429, 500, 502, 503, 504]
): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    if (error && typeof error === 'object' && 'status' in error) {
      return statuses.includes((error as { status: number }).status);
    }
    return true; // Retry unknown errors by default
  };
}

/**
 * Create an isRetryable function for specific error types
 */
export function retryableErrors(
  ...errorTypes: Array<new (...args: unknown[]) => Error>
): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    for (const ErrorType of errorTypes) {
      if (error instanceof ErrorType) {
        return true;
      }
    }
    return false;
  };
}

/**
 * Create an isRetryable function that excludes specific error types
 */
export function nonRetryableErrors(
  ...errorTypes: Array<new (...args: unknown[]) => Error>
): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    for (const ErrorType of errorTypes) {
      if (error instanceof ErrorType) {
        return false;
      }
    }
    return true;
  };
}

/**
 * Combine multiple isRetryable functions with AND logic
 */
export function allRetryable(
  ...fns: Array<(error: unknown, attempt: number) => boolean>
): (error: unknown, attempt: number) => boolean {
  return (error: unknown, attempt: number): boolean => {
    return fns.every((fn) => fn(error, attempt));
  };
}

/**
 * Combine multiple isRetryable functions with OR logic
 */
export function anyRetryable(
  ...fns: Array<(error: unknown, attempt: number) => boolean>
): (error: unknown, attempt: number) => boolean {
  return (error: unknown, attempt: number): boolean => {
    return fns.some((fn) => fn(error, attempt));
  };
}

/**
 * Create an isRetryable function with max attempts per error type
 */
export function limitedRetries(
  limits: Map<new (...args: unknown[]) => Error, number>
): (error: unknown, attempt: number) => boolean {
  const counts = new Map<new (...args: unknown[]) => Error, number>();

  return (error: unknown): boolean => {
    for (const [ErrorType, maxRetries] of limits) {
      if (error instanceof ErrorType) {
        const current = counts.get(ErrorType) ?? 0;
        if (current >= maxRetries) {
          return false;
        }
        counts.set(ErrorType, current + 1);
        return true;
      }
    }
    return true;
  };
}
