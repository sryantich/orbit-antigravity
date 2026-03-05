/**
 * Circuit breaker pattern for resilient service calls
 */

// ============================================
// Types
// ============================================

export type CircuitState = 'closed' | 'open' | 'half-open';

export interface CircuitBreakerOptions {
  /** Number of failures before opening circuit */
  failureThreshold: number;
  /** Time in ms before attempting recovery */
  resetTimeout: number;
  /** Number of successful calls in half-open to close circuit */
  successThreshold?: number;
  /** Optional timeout for individual calls */
  callTimeout?: number;
  /** Function to determine if error should count as failure */
  isFailure?: (error: unknown) => boolean;
  /** Callback when state changes */
  onStateChange?: (from: CircuitState, to: CircuitState) => void;
}

export interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  totalCalls: number;
  lastFailureTime?: number;
  lastSuccessTime?: number;
}

// ============================================
// Errors
// ============================================

export class CircuitOpenError extends Error {
  readonly resetAt: number;

  constructor(resetAt: number) {
    super('Circuit breaker is open');
    this.name = 'CircuitOpenError';
    this.resetAt = resetAt;
  }
}

export class CircuitTimeoutError extends Error {
  constructor(timeout: number) {
    super(`Circuit breaker call timed out after ${timeout}ms`);
    this.name = 'CircuitTimeoutError';
  }
}

// ============================================
// Circuit Breaker
// ============================================

/**
 * Circuit breaker for protecting against cascading failures
 */
export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failures = 0;
  private successes = 0;
  private totalCalls = 0;
  private lastFailureTime?: number;
  private lastSuccessTime?: number;
  private openedAt?: number;

  private readonly failureThreshold: number;
  private readonly resetTimeout: number;
  private readonly successThreshold: number;
  private readonly callTimeout?: number;
  private readonly isFailure: (error: unknown) => boolean;
  private readonly onStateChange?: (from: CircuitState, to: CircuitState) => void;

  constructor(options: CircuitBreakerOptions) {
    this.failureThreshold = options.failureThreshold;
    this.resetTimeout = options.resetTimeout;
    this.successThreshold = options.successThreshold ?? 1;
    this.callTimeout = options.callTimeout;
    this.isFailure = options.isFailure ?? (() => true);
    this.onStateChange = options.onStateChange;
  }

  /**
   * Get current state
   */
  getState(): CircuitState {
    this.checkStateTransition();
    return this.state;
  }

  /**
   * Get circuit breaker statistics
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.getState(),
      failures: this.failures,
      successes: this.successes,
      totalCalls: this.totalCalls,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
    };
  }

  /**
   * Check if circuit allows calls
   */
  isCallAllowed(): boolean {
    const state = this.getState();
    return state === 'closed' || state === 'half-open';
  }

  /**
   * Execute a function through the circuit breaker
   */
  async call<T>(fn: () => Promise<T>): Promise<T> {
    this.checkStateTransition();

    if (this.state === 'open') {
      throw new CircuitOpenError(this.openedAt! + this.resetTimeout);
    }

    this.totalCalls++;

    try {
      const result = await this.executeWithTimeout(fn);
      this.recordSuccess();
      return result;
    } catch (error) {
      if (this.isFailure(error)) {
        this.recordFailure();
      }
      throw error;
    }
  }

  /**
   * Execute a synchronous function through the circuit breaker
   */
  callSync<T>(fn: () => T): T {
    this.checkStateTransition();

    if (this.state === 'open') {
      throw new CircuitOpenError(this.openedAt! + this.resetTimeout);
    }

    this.totalCalls++;

    try {
      const result = fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      if (this.isFailure(error)) {
        this.recordFailure();
      }
      throw error;
    }
  }

  /**
   * Manually open the circuit
   */
  open(): void {
    this.transitionTo('open');
  }

  /**
   * Manually close the circuit
   */
  close(): void {
    this.transitionTo('closed');
    this.failures = 0;
    this.successes = 0;
  }

  /**
   * Reset all state
   */
  reset(): void {
    this.state = 'closed';
    this.failures = 0;
    this.successes = 0;
    this.totalCalls = 0;
    this.lastFailureTime = undefined;
    this.lastSuccessTime = undefined;
    this.openedAt = undefined;
  }

  private async executeWithTimeout<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.callTimeout) {
      return fn();
    }

    return Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new CircuitTimeoutError(this.callTimeout!)), this.callTimeout);
      }),
    ]);
  }

  private recordSuccess(): void {
    this.successes++;
    this.lastSuccessTime = Date.now();

    if (this.state === 'half-open' && this.successes >= this.successThreshold) {
      this.transitionTo('closed');
      this.failures = 0;
      this.successes = 0;
    }
  }

  private recordFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();
    this.successes = 0; // Reset successes on failure

    if (this.state === 'half-open') {
      this.transitionTo('open');
    } else if (this.state === 'closed' && this.failures >= this.failureThreshold) {
      this.transitionTo('open');
    }
  }

  private checkStateTransition(): void {
    if (this.state === 'open' && this.openedAt) {
      const elapsed = Date.now() - this.openedAt;
      if (elapsed >= this.resetTimeout) {
        this.transitionTo('half-open');
        this.successes = 0;
      }
    }
  }

  private transitionTo(newState: CircuitState): void {
    if (this.state === newState) return;

    const oldState = this.state;
    this.state = newState;

    if (newState === 'open') {
      this.openedAt = Date.now();
    }

    this.onStateChange?.(oldState, newState);
  }
}

/**
 * Create a circuit breaker
 */
export function createCircuitBreaker(options: CircuitBreakerOptions): CircuitBreaker {
  return new CircuitBreaker(options);
}

// ============================================
// Circuit Breaker Registry
// ============================================

/**
 * Registry for managing multiple circuit breakers
 */
export class CircuitBreakerRegistry {
  private breakers = new Map<string, CircuitBreaker>();
  private defaultOptions: CircuitBreakerOptions;

  constructor(defaultOptions: CircuitBreakerOptions) {
    this.defaultOptions = defaultOptions;
  }

  /**
   * Get or create a circuit breaker
   */
  get(name: string, options?: Partial<CircuitBreakerOptions>): CircuitBreaker {
    let breaker = this.breakers.get(name);

    if (!breaker) {
      breaker = new CircuitBreaker({ ...this.defaultOptions, ...options });
      this.breakers.set(name, breaker);
    }

    return breaker;
  }

  /**
   * Check if a circuit breaker exists
   */
  has(name: string): boolean {
    return this.breakers.has(name);
  }

  /**
   * Remove a circuit breaker
   */
  remove(name: string): boolean {
    return this.breakers.delete(name);
  }

  /**
   * Get all circuit breaker names
   */
  names(): string[] {
    return Array.from(this.breakers.keys());
  }

  /**
   * Get stats for all circuit breakers
   */
  getAllStats(): Record<string, CircuitBreakerStats> {
    const stats: Record<string, CircuitBreakerStats> = {};
    for (const [name, breaker] of this.breakers) {
      stats[name] = breaker.getStats();
    }
    return stats;
  }

  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }

  /**
   * Clear all circuit breakers
   */
  clear(): void {
    this.breakers.clear();
  }
}

/**
 * Create a circuit breaker registry
 */
export function createCircuitBreakerRegistry(
  defaultOptions: CircuitBreakerOptions
): CircuitBreakerRegistry {
  return new CircuitBreakerRegistry(defaultOptions);
}

// ============================================
// Decorator/Wrapper Functions
// ============================================

/**
 * Wrap an async function with circuit breaker
 */
export function withCircuitBreaker<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  breaker: CircuitBreaker
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>> {
  return async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
    return breaker.call(() => fn(...args)) as Promise<Awaited<ReturnType<T>>>;
  };
}

/**
 * Wrap a sync function with circuit breaker
 */
export function withCircuitBreakerSync<T extends (...args: unknown[]) => unknown>(
  fn: T,
  breaker: CircuitBreaker
): (...args: Parameters<T>) => ReturnType<T> {
  return (...args: Parameters<T>): ReturnType<T> => {
    return breaker.callSync(() => fn(...args)) as ReturnType<T>;
  };
}

// ============================================
// Utility Functions
// ============================================

/**
 * Check if an error is a CircuitOpenError
 */
export function isCircuitOpenError(error: unknown): error is CircuitOpenError {
  return error instanceof CircuitOpenError;
}

/**
 * Check if an error is a CircuitTimeoutError
 */
export function isCircuitTimeoutError(error: unknown): error is CircuitTimeoutError {
  return error instanceof CircuitTimeoutError;
}

/**
 * Create an isFailure function that excludes certain error types
 */
export function excludeErrors(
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
 * Create an isFailure function based on HTTP status codes
 */
export function httpStatusFailure(
  failureStatuses: number[] = [500, 502, 503, 504]
): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    if (error && typeof error === 'object' && 'status' in error) {
      return failureStatuses.includes((error as { status: number }).status);
    }
    return true;
  };
}
