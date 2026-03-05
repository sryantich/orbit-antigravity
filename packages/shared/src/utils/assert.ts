/**
 * Assertion and invariant utilities for defensive programming
 */

// ============================================
// Types
// ============================================

export type AssertionError = Error & { readonly code: 'ASSERTION_FAILED' };

// ============================================
// Core Assertions
// ============================================

/**
 * Assert that a condition is true
 * @throws AssertionError if condition is false
 */
export function assert(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    const error = new Error(message ?? 'Assertion failed') as AssertionError;
    (error as { code: string }).code = 'ASSERTION_FAILED';
    error.name = 'AssertionError';
    throw error;
  }
}

/**
 * Assert that a value is defined (not null or undefined)
 */
export function assertDefined<T>(
  value: T | null | undefined,
  message?: string
): asserts value is T {
  if (value === null || value === undefined) {
    throw makeAssertionError(message ?? 'Expected value to be defined');
  }
}

/**
 * Assert that a value is not null
 */
export function assertNotNull<T>(value: T | null, message?: string): asserts value is T {
  if (value === null) {
    throw makeAssertionError(message ?? 'Expected value to not be null');
  }
}

/**
 * Assert that a value is not undefined
 */
export function assertNotUndefined<T>(value: T | undefined, message?: string): asserts value is T {
  if (value === undefined) {
    throw makeAssertionError(message ?? 'Expected value to not be undefined');
  }
}

/**
 * Assert code path should never be reached
 */
export function assertNever(value: never, message?: string): never {
  throw makeAssertionError(message ?? `Unexpected value: ${JSON.stringify(value)}`);
}

/**
 * Assert that code path should be unreachable
 */
export function unreachable(message?: string): never {
  throw makeAssertionError(message ?? 'Reached unreachable code');
}

// ============================================
// Type Assertions
// ============================================

/**
 * Assert that value is a string
 */
export function assertString(value: unknown, message?: string): asserts value is string {
  if (typeof value !== 'string') {
    throw makeAssertionError(message ?? `Expected string, got ${typeof value}`);
  }
}

/**
 * Assert that value is a number
 */
export function assertNumber(value: unknown, message?: string): asserts value is number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw makeAssertionError(message ?? `Expected number, got ${typeof value}`);
  }
}

/**
 * Assert that value is a finite number
 */
export function assertFiniteNumber(value: unknown, message?: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw makeAssertionError(message ?? `Expected finite number, got ${value}`);
  }
}

/**
 * Assert that value is an integer
 */
export function assertInteger(value: unknown, message?: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw makeAssertionError(message ?? `Expected integer, got ${value}`);
  }
}

/**
 * Assert that value is a boolean
 */
export function assertBoolean(value: unknown, message?: string): asserts value is boolean {
  if (typeof value !== 'boolean') {
    throw makeAssertionError(message ?? `Expected boolean, got ${typeof value}`);
  }
}

/**
 * Assert that value is a function
 */
export function assertFunction(
  value: unknown,
  message?: string
): asserts value is (...args: unknown[]) => unknown {
  if (typeof value !== 'function') {
    throw makeAssertionError(message ?? `Expected function, got ${typeof value}`);
  }
}

/**
 * Assert that value is an object (not null)
 */
export function assertObject(
  value: unknown,
  message?: string
): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    throw makeAssertionError(
      message ?? `Expected object, got ${value === null ? 'null' : typeof value}`
    );
  }
}

/**
 * Assert that value is an array
 */
export function assertArray(value: unknown, message?: string): asserts value is unknown[] {
  if (!Array.isArray(value)) {
    throw makeAssertionError(message ?? `Expected array, got ${typeof value}`);
  }
}

// ============================================
// Value Assertions
// ============================================

/**
 * Assert that value is within a range
 */
export function assertInRange(
  value: number,
  min: number,
  max: number,
  message?: string
): asserts value is number {
  if (value < min || value > max) {
    throw makeAssertionError(message ?? `Expected ${value} to be in range [${min}, ${max}]`);
  }
}

/**
 * Assert that value is positive
 */
export function assertPositive(value: number, message?: string): asserts value is number {
  if (value <= 0) {
    throw makeAssertionError(message ?? `Expected positive number, got ${value}`);
  }
}

/**
 * Assert that value is non-negative
 */
export function assertNonNegative(value: number, message?: string): asserts value is number {
  if (value < 0) {
    throw makeAssertionError(message ?? `Expected non-negative number, got ${value}`);
  }
}

/**
 * Assert that string is not empty
 */
export function assertNonEmptyString(value: unknown, message?: string): asserts value is string {
  if (typeof value !== 'string' || value.length === 0) {
    throw makeAssertionError(message ?? 'Expected non-empty string');
  }
}

/**
 * Assert that array is not empty
 */
export function assertNonEmptyArray<T>(value: T[], message?: string): asserts value is [T, ...T[]] {
  if (!Array.isArray(value) || value.length === 0) {
    throw makeAssertionError(message ?? 'Expected non-empty array');
  }
}

/**
 * Assert that value matches a pattern
 */
export function assertMatches(
  value: string,
  pattern: RegExp,
  message?: string
): asserts value is string {
  if (!pattern.test(value)) {
    throw makeAssertionError(message ?? `Expected ${value} to match ${pattern}`);
  }
}

/**
 * Assert that object has a property
 */
export function assertHasProperty<K extends string>(
  obj: unknown,
  key: K,
  message?: string
): asserts obj is Record<K, unknown> {
  if (typeof obj !== 'object' || obj === null || !(key in obj)) {
    throw makeAssertionError(message ?? `Expected object to have property "${key}"`);
  }
}

// ============================================
// Invariants
// ============================================

/**
 * Check an invariant condition (always checked, even in production)
 */
export function invariant(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw makeAssertionError(message ?? 'Invariant violation');
  }
}

/**
 * Precondition check for function inputs
 */
export function precondition(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw makeAssertionError(message ?? 'Precondition failed');
  }
}

/**
 * Postcondition check for function outputs
 */
export function postcondition(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw makeAssertionError(message ?? 'Postcondition failed');
  }
}

// ============================================
// Safe Assertions (return boolean)
// ============================================

/**
 * Check if condition is true (does not throw)
 */
export function check(condition: unknown): condition is true {
  return Boolean(condition);
}

/**
 * Check if value is defined (does not throw)
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Check if value is null or undefined
 */
export function isNullish(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Create an assertion error
 */
function makeAssertionError(message: string): AssertionError {
  const error = new Error(message) as AssertionError;
  (error as { code: string }).code = 'ASSERTION_FAILED';
  error.name = 'AssertionError';
  return error;
}

/**
 * Check if error is an AssertionError
 */
export function isAssertionError(error: unknown): error is AssertionError {
  return (
    error instanceof Error &&
    'code' in error &&
    (error as AssertionError).code === 'ASSERTION_FAILED'
  );
}

/**
 * Wrap a function with assertions
 */
export function withAssertions<T extends (...args: unknown[]) => unknown>(
  fn: T,
  assertions: {
    pre?: (...args: Parameters<T>) => void;
    post?: (result: ReturnType<T>, ...args: Parameters<T>) => void;
  }
): T {
  return ((...args: Parameters<T>) => {
    if (assertions.pre) {
      assertions.pre(...args);
    }
    const result = fn(...args);
    if (assertions.post) {
      assertions.post(result as ReturnType<T>, ...args);
    }
    return result;
  }) as T;
}

/**
 * Create a type guard assertion
 */
export function createTypeAssertion<T>(
  guard: (value: unknown) => value is T,
  typeName: string
): (value: unknown, message?: string) => asserts value is T {
  return (value: unknown, message?: string): asserts value is T => {
    if (!guard(value)) {
      throw makeAssertionError(message ?? `Expected ${typeName}`);
    }
  };
}
