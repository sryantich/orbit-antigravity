/**
 * Functional programming utilities
 * Composable functions, currying, and combinators
 */

// ============================================
// Types
// ============================================

export type Fn<A, B> = (a: A) => B;
export type UnaryFn<T> = (arg: T) => T;
export type Predicate<T> = (value: T) => boolean;
export type Mapper<A, B> = (value: A) => B;
export type Reducer<T, A> = (acc: A, value: T) => A;
export type Comparator<T> = (a: T, b: T) => number;

// ============================================
// Pipe & Compose
// ============================================

/**
 * Pipe a value through a series of functions (left to right)
 */
export function pipe<A>(value: A): A;
export function pipe<A, B>(value: A, fn1: Fn<A, B>): B;
export function pipe<A, B, C>(value: A, fn1: Fn<A, B>, fn2: Fn<B, C>): C;
export function pipe<A, B, C, D>(value: A, fn1: Fn<A, B>, fn2: Fn<B, C>, fn3: Fn<C, D>): D;
export function pipe<A, B, C, D, E>(
  value: A,
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>
): E;
export function pipe<A, B, C, D, E, F>(
  value: A,
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>,
  fn5: Fn<E, F>
): F;
export function pipe<A, B, C, D, E, F, G>(
  value: A,
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>,
  fn5: Fn<E, F>,
  fn6: Fn<F, G>
): G;
export function pipe<A, B, C, D, E, F, G, H>(
  value: A,
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>,
  fn5: Fn<E, F>,
  fn6: Fn<F, G>,
  fn7: Fn<G, H>
): H;
export function pipe<A, B, C, D, E, F, G, H, I>(
  value: A,
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>,
  fn5: Fn<E, F>,
  fn6: Fn<F, G>,
  fn7: Fn<G, H>,
  fn8: Fn<H, I>
): I;
export function pipe(value: unknown, ...fns: Fn<unknown, unknown>[]): unknown {
  return fns.reduce((acc, fn) => fn(acc), value);
}

/**
 * Create a piped function from a series of functions (left to right)
 */
export function flow<A, B>(fn1: Fn<A, B>): Fn<A, B>;
export function flow<A, B, C>(fn1: Fn<A, B>, fn2: Fn<B, C>): Fn<A, C>;
export function flow<A, B, C, D>(fn1: Fn<A, B>, fn2: Fn<B, C>, fn3: Fn<C, D>): Fn<A, D>;
export function flow<A, B, C, D, E>(
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>
): Fn<A, E>;
export function flow<A, B, C, D, E, F>(
  fn1: Fn<A, B>,
  fn2: Fn<B, C>,
  fn3: Fn<C, D>,
  fn4: Fn<D, E>,
  fn5: Fn<E, F>
): Fn<A, F>;
export function flow(...fns: Fn<unknown, unknown>[]): Fn<unknown, unknown> {
  return (value: unknown) => fns.reduce((acc, fn) => fn(acc), value);
}

/**
 * Compose functions (right to left)
 */
export function compose<A, B>(fn1: Fn<A, B>): Fn<A, B>;
export function compose<A, B, C>(fn1: Fn<B, C>, fn2: Fn<A, B>): Fn<A, C>;
export function compose<A, B, C, D>(fn1: Fn<C, D>, fn2: Fn<B, C>, fn3: Fn<A, B>): Fn<A, D>;
export function compose<A, B, C, D, E>(
  fn1: Fn<D, E>,
  fn2: Fn<C, D>,
  fn3: Fn<B, C>,
  fn4: Fn<A, B>
): Fn<A, E>;
export function compose<A, B, C, D, E, F>(
  fn1: Fn<E, F>,
  fn2: Fn<D, E>,
  fn3: Fn<C, D>,
  fn4: Fn<B, C>,
  fn5: Fn<A, B>
): Fn<A, F>;
export function compose(...fns: Fn<unknown, unknown>[]): Fn<unknown, unknown> {
  return (value: unknown) => fns.reduceRight((acc, fn) => fn(acc), value);
}

// ============================================
// Currying
// ============================================

/**
 * Curry a function with 2 arguments
 */
export function curry2<A, B, R>(fn: (a: A, b: B) => R): (a: A) => (b: B) => R {
  return (a: A) => (b: B) => fn(a, b);
}

/**
 * Curry a function with 3 arguments
 */
export function curry3<A, B, C, R>(fn: (a: A, b: B, c: C) => R): (a: A) => (b: B) => (c: C) => R {
  return (a: A) => (b: B) => (c: C) => fn(a, b, c);
}

/**
 * Curry a function with 4 arguments
 */
export function curry4<A, B, C, D, R>(
  fn: (a: A, b: B, c: C, d: D) => R
): (a: A) => (b: B) => (c: C) => (d: D) => R {
  return (a: A) => (b: B) => (c: C) => (d: D) => fn(a, b, c, d);
}

/**
 * Generic curry that works with any arity
 */
export function curry(
  fn: (...args: unknown[]) => unknown
): (...args: unknown[]) => unknown | ((...args: unknown[]) => unknown) {
  const arity = fn.length;

  const curried = (...args: unknown[]): unknown | ((...args: unknown[]) => unknown) => {
    if (args.length >= arity) {
      return fn(...args);
    }
    return (...moreArgs: unknown[]) => curried(...args, ...moreArgs);
  };

  return curried;
}

/**
 * Partially apply arguments to a function
 */
export function partial<A, B extends unknown[], R>(
  fn: (a: A, ...rest: B) => R,
  a: A
): (...rest: B) => R {
  return (...rest: B) => fn(a, ...rest);
}

/**
 * Partially apply from the right
 */
export function partialRight<A extends unknown[], B, R>(
  fn: (...args: [...A, B]) => R,
  b: B
): (...args: A) => R {
  return (...args: A) => fn(...args, b);
}

// ============================================
// Function Combinators
// ============================================

/**
 * Identity function
 */
export function identity<T>(value: T): T {
  return value;
}

/**
 * Constant function - ignores its argument and returns the value
 */
export function constant<T>(value: T): () => T {
  return () => value;
}

/**
 * Always returns the same value regardless of argument
 */
export function always<T>(value: T): <U>(_: U) => T {
  return (_) => value;
}

/**
 * Negate a predicate
 */
export function not<T>(predicate: Predicate<T>): Predicate<T> {
  return (value: T) => !predicate(value);
}

/**
 * Combine predicates with AND
 */
export function and<T>(...predicates: Predicate<T>[]): Predicate<T> {
  return (value: T) => predicates.every((p) => p(value));
}

/**
 * Combine predicates with OR
 */
export function or<T>(...predicates: Predicate<T>[]): Predicate<T> {
  return (value: T) => predicates.some((p) => p(value));
}

/**
 * No-op function
 */
export function noop(): void {
  // intentionally empty
}

/**
 * Flip the arguments of a binary function
 */
export function flip<A, B, R>(fn: (a: A, b: B) => R): (b: B, a: A) => R {
  return (b: B, a: A) => fn(a, b);
}

/**
 * Call a function with arguments
 */
export function apply<T, R>(fn: (...args: T[]) => R, args: T[]): R {
  return fn(...args);
}

/**
 * Tap into a value (useful for debugging in pipes)
 */
export function tap<T>(fn: (value: T) => void): (value: T) => T {
  return (value: T) => {
    fn(value);
    return value;
  };
}

/**
 * Log a value and return it
 */
export function trace<T>(label: string): (value: T) => T {
  // eslint-disable-next-line no-console
  return tap((value) => console.log(label, value));
}

// ============================================
// Conditional Functions
// ============================================

/**
 * Conditional execution
 */
export function when<T>(predicate: Predicate<T>, fn: UnaryFn<T>): (value: T) => T {
  return (value: T) => (predicate(value) ? fn(value) : value);
}

/**
 * Execute function unless predicate is true
 */
export function unless<T>(predicate: Predicate<T>, fn: UnaryFn<T>): (value: T) => T {
  return (value: T) => (predicate(value) ? value : fn(value));
}

/**
 * If-then-else as a function
 */
export function ifElse<T, R>(
  predicate: Predicate<T>,
  onTrue: Fn<T, R>,
  onFalse: Fn<T, R>
): Fn<T, R> {
  return (value: T) => (predicate(value) ? onTrue(value) : onFalse(value));
}

/**
 * Pattern matching style conditional
 */
export function cond<T, R>(
  pairs: Array<[Predicate<T>, Fn<T, R>]>,
  defaultFn?: Fn<T, R>
): Fn<T, R | undefined> {
  return (value: T) => {
    for (const [predicate, fn] of pairs) {
      if (predicate(value)) {
        return fn(value);
      }
    }
    return defaultFn?.(value);
  };
}

// ============================================
// Memoization
// ============================================

/**
 * Simple memoization for single-argument functions
 */
export function memoize<A, R>(fn: Fn<A, R>): Fn<A, R> {
  const cache = new Map<A, R>();
  return (arg: A) => {
    if (cache.has(arg)) {
      return cache.get(arg)!;
    }
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

/**
 * Memoization with custom key function
 */
export function memoizeBy<A, K, R>(fn: Fn<A, R>, keyFn: Fn<A, K>): Fn<A, R> {
  const cache = new Map<K, R>();
  return (arg: A) => {
    const key = keyFn(arg);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(arg);
    cache.set(key, result);
    return result;
  };
}

/**
 * Memoization with max size (LRU-like)
 */
export function memoizeWithSize<A, R>(fn: Fn<A, R>, maxSize: number): Fn<A, R> {
  const cache = new Map<A, R>();
  return (arg: A) => {
    if (cache.has(arg)) {
      // Move to end (most recently used)
      const value = cache.get(arg)!;
      cache.delete(arg);
      cache.set(arg, value);
      return value;
    }

    const result = fn(arg);

    if (cache.size >= maxSize) {
      // Remove oldest entry
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    cache.set(arg, result);
    return result;
  };
}

// ============================================
// Once / Debounce / Throttle
// ============================================

/**
 * Call function only once
 */
export function once<T extends (...args: unknown[]) => unknown>(fn: T): T {
  let called = false;
  let result: ReturnType<T>;

  return ((...args: Parameters<T>) => {
    if (!called) {
      called = true;
      result = fn(...args) as ReturnType<T>;
    }
    return result;
  }) as T;
}

/**
 * Call function at most n times
 */
export function times<T extends (...args: unknown[]) => unknown>(n: number, fn: T): T {
  let count = 0;
  let result: ReturnType<T>;

  return ((...args: Parameters<T>) => {
    if (count < n) {
      count++;
      result = fn(...args) as ReturnType<T>;
    }
    return result;
  }) as T;
}

/**
 * Call function only after it's been called n times
 */
export function after<T extends (...args: unknown[]) => unknown>(n: number, fn: T): T {
  let count = 0;

  return ((...args: Parameters<T>) => {
    count++;
    if (count >= n) {
      return fn(...args);
    }
    return undefined as ReturnType<T>;
  }) as T;
}

/**
 * Call function only before it's been called n times
 */
export function before<T extends (...args: unknown[]) => unknown>(n: number, fn: T): T {
  let count = 0;
  let result: ReturnType<T>;

  return ((...args: Parameters<T>) => {
    count++;
    if (count < n) {
      result = fn(...args) as ReturnType<T>;
    }
    return result;
  }) as T;
}

// ============================================
// Property Access
// ============================================

/**
 * Get a property from an object
 */
export function prop<K extends string>(key: K): <T extends Record<K, unknown>>(obj: T) => T[K] {
  return (obj) => obj[key];
}

/**
 * Get a nested property using dot notation
 */
export function path<T>(pathStr: string): (obj: unknown) => T | undefined {
  const keys = pathStr.split('.');
  return (obj: unknown) => {
    let current: unknown = obj;
    for (const key of keys) {
      if (current === null || current === undefined) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[key];
    }
    return current as T;
  };
}

/**
 * Set a property on an object (returns new object)
 */
export function assoc<K extends string, V>(
  key: K,
  value: V
): <T extends object>(obj: T) => T & Record<K, V> {
  return (obj) => ({ ...obj, [key]: value }) as T & Record<K, V>;
}

/**
 * Remove a property from an object (returns new object)
 */
export function dissoc<K extends string>(
  key: K
): <T extends Record<K, unknown>>(obj: T) => Omit<T, K> {
  return (obj) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [key]: _removed, ...rest } = obj;
    return rest as Omit<T, K>;
  };
}

// ============================================
// Comparison Functions
// ============================================

/**
 * Check if two values are equal
 */
export function equals<T>(a: T): Predicate<T> {
  return (b: T) => a === b;
}

/**
 * Check if value is greater than
 */
export function gt(a: number): Predicate<number> {
  return (b: number) => b > a;
}

/**
 * Check if value is greater than or equal
 */
export function gte(a: number): Predicate<number> {
  return (b: number) => b >= a;
}

/**
 * Check if value is less than
 */
export function lt(a: number): Predicate<number> {
  return (b: number) => b < a;
}

/**
 * Check if value is less than or equal
 */
export function lte(a: number): Predicate<number> {
  return (b: number) => b <= a;
}

/**
 * Check if value is between two values (inclusive)
 */
export function between(min: number, max: number): Predicate<number> {
  return (n: number) => n >= min && n <= max;
}

// ============================================
// Async Variants
// ============================================

/**
 * Pipe a value through async functions
 */
export async function pipeAsync<A>(value: A): Promise<A>;
export async function pipeAsync<A, B>(value: A, fn1: Fn<A, Promise<B> | B>): Promise<B>;
export async function pipeAsync<A, B, C>(
  value: A,
  fn1: Fn<A, Promise<B> | B>,
  fn2: Fn<B, Promise<C> | C>
): Promise<C>;
export async function pipeAsync<A, B, C, D>(
  value: A,
  fn1: Fn<A, Promise<B> | B>,
  fn2: Fn<B, Promise<C> | C>,
  fn3: Fn<C, Promise<D> | D>
): Promise<D>;
export async function pipeAsync<A, B, C, D, E>(
  value: A,
  fn1: Fn<A, Promise<B> | B>,
  fn2: Fn<B, Promise<C> | C>,
  fn3: Fn<C, Promise<D> | D>,
  fn4: Fn<D, Promise<E> | E>
): Promise<E>;
export async function pipeAsync(
  value: unknown,
  ...fns: Fn<unknown, Promise<unknown> | unknown>[]
): Promise<unknown> {
  let result = value;
  for (const fn of fns) {
    result = await fn(result);
  }
  return result;
}

/**
 * Create an async flow
 */
export function flowAsync<A, B>(fn1: Fn<A, Promise<B> | B>): Fn<A, Promise<B>>;
export function flowAsync<A, B, C>(
  fn1: Fn<A, Promise<B> | B>,
  fn2: Fn<B, Promise<C> | C>
): Fn<A, Promise<C>>;
export function flowAsync<A, B, C, D>(
  fn1: Fn<A, Promise<B> | B>,
  fn2: Fn<B, Promise<C> | C>,
  fn3: Fn<C, Promise<D> | D>
): Fn<A, Promise<D>>;
export function flowAsync(
  ...fns: Fn<unknown, Promise<unknown> | unknown>[]
): Fn<unknown, Promise<unknown>> {
  return async (value: unknown) => {
    let result = value;
    for (const fn of fns) {
      result = await fn(result);
    }
    return result;
  };
}

/**
 * Async tap for side effects in async pipelines
 */
export function tapAsync<T>(fn: (value: T) => Promise<void> | void): (value: T) => Promise<T> {
  return async (value: T) => {
    await fn(value);
    return value;
  };
}

// ============================================
// Utility Type Constructors
// ============================================

/**
 * Create a comparator from a mapping function
 */
export function compareBy<T, K>(fn: Fn<T, K>): Comparator<T> {
  return (a: T, b: T) => {
    const ka = fn(a);
    const kb = fn(b);
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    return 0;
  };
}

/**
 * Reverse a comparator
 */
export function reverseComparator<T>(comparator: Comparator<T>): Comparator<T> {
  return (a: T, b: T) => comparator(b, a);
}

/**
 * Combine comparators (for multi-key sorting)
 */
export function combineComparators<T>(...comparators: Comparator<T>[]): Comparator<T> {
  return (a: T, b: T) => {
    for (const comparator of comparators) {
      const result = comparator(a, b);
      if (result !== 0) return result;
    }
    return 0;
  };
}
