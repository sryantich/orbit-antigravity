/**
 * Option type for handling nullable values without null checks
 * Inspired by Rust's Option<T> type
 */

export type Option<T> = Some<T> | None;

export interface Some<T> {
  readonly some: true;
  readonly value: T;
}

export interface None {
  readonly some: false;
}

const NONE: None = { some: false };

/**
 * Create a Some option with a value
 */
export function some<T>(value: T): Some<T> {
  return { some: true, value };
}

/**
 * Get the None singleton
 */
export function none(): None {
  return NONE;
}

/**
 * Create an Option from a nullable value
 */
export function fromNullable<T>(value: T | null | undefined): Option<T> {
  return value === null || value === undefined ? none() : some(value);
}

/**
 * Check if an option is Some
 */
export function isSome<T>(option: Option<T>): option is Some<T> {
  return option.some === true;
}

/**
 * Check if an option is None
 */
export function isNone<T>(option: Option<T>): option is None {
  return option.some === false;
}

/**
 * Unwrap an option, throwing if it's None
 */
export function unwrapOption<T>(option: Option<T>, message = 'Called unwrap on None'): T {
  if (isSome(option)) {
    return option.value;
  }
  throw new Error(message);
}

/**
 * Unwrap an option with a default value
 */
export function unwrapOptionOr<T>(option: Option<T>, defaultValue: T): T {
  if (isSome(option)) {
    return option.value;
  }
  return defaultValue;
}

/**
 * Unwrap an option with a function that provides the default value
 */
export function unwrapOptionOrElse<T>(option: Option<T>, fn: () => T): T {
  if (isSome(option)) {
    return option.value;
  }
  return fn();
}

/**
 * Map the value of a Some option
 */
export function mapOption<T, U>(option: Option<T>, fn: (value: T) => U): Option<U> {
  if (isSome(option)) {
    return some(fn(option.value));
  }
  return none();
}

/**
 * Chain options (flatMap)
 */
export function andThenOption<T, U>(option: Option<T>, fn: (value: T) => Option<U>): Option<U> {
  if (isSome(option)) {
    return fn(option.value);
  }
  return none();
}

/**
 * Provide an alternative option if the first is None
 */
export function orOption<T>(option: Option<T>, alternative: Option<T>): Option<T> {
  if (isSome(option)) {
    return option;
  }
  return alternative;
}

/**
 * Provide an alternative computed option if the first is None
 */
export function orElseOption<T>(option: Option<T>, fn: () => Option<T>): Option<T> {
  if (isSome(option)) {
    return option;
  }
  return fn();
}

/**
 * Filter an option based on a predicate
 */
export function filterOption<T>(option: Option<T>, predicate: (value: T) => boolean): Option<T> {
  if (isSome(option) && predicate(option.value)) {
    return option;
  }
  return none();
}

/**
 * Convert an Option to a nullable value
 */
export function toNullable<T>(option: Option<T>): T | null {
  if (isSome(option)) {
    return option.value;
  }
  return null;
}

/**
 * Convert an Option to undefined
 */
export function toUndefined<T>(option: Option<T>): T | undefined {
  if (isSome(option)) {
    return option.value;
  }
  return undefined;
}

/**
 * Zip two options together
 */
export function zipOption<T, U>(a: Option<T>, b: Option<U>): Option<[T, U]> {
  if (isSome(a) && isSome(b)) {
    return some([a.value, b.value]);
  }
  return none();
}

/**
 * Combine multiple options into a single option
 * Returns Some with array of values if all are Some, or None if any is None
 */
export function allOptions<T>(options: Option<T>[]): Option<T[]> {
  const values: T[] = [];
  for (const option of options) {
    if (isNone(option)) {
      return none();
    }
    values.push(option.value);
  }
  return some(values);
}

/**
 * Match on an option to handle both cases
 */
export function matchOption<T, U>(
  option: Option<T>,
  handlers: {
    some: (value: T) => U;
    none: () => U;
  }
): U {
  if (isSome(option)) {
    return handlers.some(option.value);
  }
  return handlers.none();
}

/**
 * Check if the option contains a specific value
 */
export function contains<T>(option: Option<T>, value: T): boolean {
  return isSome(option) && option.value === value;
}

/**
 * Execute a side effect if the option is Some
 */
export function ifSome<T>(option: Option<T>, fn: (value: T) => void): void {
  if (isSome(option)) {
    fn(option.value);
  }
}

/**
 * Execute a side effect if the option is None
 */
export function ifNone<T>(option: Option<T>, fn: () => void): void {
  if (isNone(option)) {
    fn();
  }
}
