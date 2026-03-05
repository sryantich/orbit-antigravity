/**
 * Type coercion utilities for safely converting values
 */

// ============================================
// String Coercion
// ============================================

/**
 * Coerce value to string
 */
export function toString(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  if (typeof value === 'symbol') {
    return value.description || '';
  }
  if (Array.isArray(value)) {
    return value.map(toString).join(',');
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}

/**
 * Coerce to string or return undefined
 */
export function toStringOrUndefined(value: unknown): string | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  return toString(value);
}

/**
 * Coerce to string or return default
 */
export function toStringOr(value: unknown, defaultValue: string): string {
  if (value === null || value === undefined || value === '') {
    return defaultValue;
  }
  return toString(value);
}

// ============================================
// Number Coercion
// ============================================

/**
 * Coerce value to number
 * Returns NaN for non-numeric values
 */
export function toNumber(value: unknown): number {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'bigint') {
    return Number(value);
  }
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return NaN;
    const parsed = Number(trimmed);
    return parsed;
  }
  if (value instanceof Date) {
    return value.getTime();
  }
  return NaN;
}

/**
 * Coerce to number or return undefined
 */
export function toNumberOrUndefined(value: unknown): number | undefined {
  const num = toNumber(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Coerce to number or return default
 */
export function toNumberOr(value: unknown, defaultValue: number): number {
  const num = toNumber(value);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Coerce to integer
 */
export function toInteger(value: unknown): number {
  const num = toNumber(value);
  if (isNaN(num)) return NaN;
  return Math.trunc(num);
}

/**
 * Coerce to integer or return undefined
 */
export function toIntegerOrUndefined(value: unknown): number | undefined {
  const num = toInteger(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Coerce to integer or return default
 */
export function toIntegerOr(value: unknown, defaultValue: number): number {
  const num = toInteger(value);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Coerce to positive number (returns NaN if not positive)
 */
export function toPositive(value: unknown): number {
  const num = toNumber(value);
  return num > 0 ? num : NaN;
}

/**
 * Coerce to non-negative number (returns NaN if negative)
 */
export function toNonNegative(value: unknown): number {
  const num = toNumber(value);
  return num >= 0 ? num : NaN;
}

/**
 * Coerce to finite number (returns NaN for Infinity)
 */
export function toFinite(value: unknown): number {
  const num = toNumber(value);
  return Number.isFinite(num) ? num : NaN;
}

// ============================================
// Boolean Coercion
// ============================================

/**
 * Coerce value to boolean
 * Uses JavaScript truthy/falsy semantics
 */
export function toBoolean(value: unknown): boolean {
  return Boolean(value);
}

/**
 * Parse a string as boolean (strict parsing)
 * Returns true for "true", "1", "yes", "on"
 * Returns false for "false", "0", "no", "off"
 * Returns undefined for anything else
 */
export function parseBooleanStrict(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
    return undefined;
  }
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    if (['true', '1', 'yes', 'on'].includes(lower)) return true;
    if (['false', '0', 'no', 'off'].includes(lower)) return false;
    return undefined;
  }
  return undefined;
}

/**
 * Parse boolean with default
 */
export function toBooleanOr(value: unknown, defaultValue: boolean): boolean {
  const parsed = parseBooleanStrict(value);
  return parsed !== undefined ? parsed : defaultValue;
}

// ============================================
// Array Coercion
// ============================================

/**
 * Coerce value to array
 * Wraps non-array values in array, returns empty array for null/undefined
 */
export function toArray<T>(value: T | T[] | null | undefined): T[] {
  if (value === null || value === undefined) {
    return [];
  }
  if (Array.isArray(value)) {
    return value;
  }
  return [value];
}

/**
 * Coerce value to array of strings
 */
export function toStringArray(value: unknown): string[] {
  if (value === null || value === undefined) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map(toString);
  }
  if (typeof value === 'string') {
    // Split on common delimiters
    return value
      .split(/[,;|\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [toString(value)];
}

/**
 * Coerce value to array of numbers
 */
export function toNumberArray(value: unknown): number[] {
  if (value === null || value === undefined) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map(toNumber).filter((n) => !isNaN(n));
  }
  if (typeof value === 'string') {
    return value
      .split(/[,;|\n]/)
      .map((s) => toNumber(s.trim()))
      .filter((n) => !isNaN(n));
  }
  const num = toNumber(value);
  return isNaN(num) ? [] : [num];
}

// ============================================
// Date Coercion
// ============================================

/**
 * Coerce value to Date
 * Returns Invalid Date for non-parseable values
 */
export function toDate(value: unknown): Date {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'number') {
    return new Date(value);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return new Date(NaN);
    return new Date(trimmed);
  }
  return new Date(NaN);
}

/**
 * Coerce to Date or return undefined
 */
export function toDateOrUndefined(value: unknown): Date | undefined {
  const date = toDate(value);
  return isNaN(date.getTime()) ? undefined : date;
}

/**
 * Coerce to Date or return default
 */
export function toDateOr(value: unknown, defaultValue: Date): Date {
  const date = toDate(value);
  return isNaN(date.getTime()) ? defaultValue : date;
}

/**
 * Coerce to Unix timestamp (seconds)
 */
export function toUnixTimestamp(value: unknown): number {
  const date = toDate(value);
  return isNaN(date.getTime()) ? NaN : Math.floor(date.getTime() / 1000);
}

// ============================================
// Object Coercion
// ============================================

/**
 * Coerce to plain object
 */
export function toObject<T extends Record<string, unknown>>(value: unknown): T | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'object' && !Array.isArray(value)) {
    return value as T;
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as T;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Coerce to object or return default
 */
export function toObjectOr<T extends Record<string, unknown>>(value: unknown, defaultValue: T): T {
  const obj = toObject<T>(value);
  return obj !== null ? obj : defaultValue;
}

// ============================================
// JSON Coercion
// ============================================

/**
 * Parse JSON safely
 */
export function parseJson<T>(value: unknown): T | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return undefined;
    }
  }
  // Return non-string values as-is if they're objects
  if (typeof value === 'object') {
    return value as T;
  }
  return undefined;
}

/**
 * Parse JSON with default
 */
export function parseJsonOr<T>(value: unknown, defaultValue: T): T {
  const parsed = parseJson<T>(value);
  return parsed !== undefined ? parsed : defaultValue;
}

/**
 * Stringify to JSON safely
 */
export function toJson(value: unknown, pretty?: boolean): string | undefined {
  try {
    return pretty ? JSON.stringify(value, null, 2) : JSON.stringify(value);
  } catch {
    return undefined;
  }
}

// ============================================
// Specialized Coercion
// ============================================

/**
 * Coerce to enum value
 */
export function toEnum<T extends string>(value: unknown, validValues: readonly T[]): T | undefined {
  const str = toString(value);
  return validValues.includes(str as T) ? (str as T) : undefined;
}

/**
 * Coerce to enum value with default
 */
export function toEnumOr<T extends string>(
  value: unknown,
  validValues: readonly T[],
  defaultValue: T
): T {
  return toEnum(value, validValues) ?? defaultValue;
}

/**
 * Coerce to URL
 */
export function toUrl(value: unknown): URL | undefined {
  if (value instanceof URL) {
    return value;
  }
  if (typeof value === 'string') {
    try {
      return new URL(value);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * Coerce to RegExp
 */
export function toRegExp(value: unknown, flags?: string): RegExp | undefined {
  if (value instanceof RegExp) {
    return value;
  }
  if (typeof value === 'string') {
    try {
      return new RegExp(value, flags);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

// ============================================
// Type Checking Utilities
// ============================================

/**
 * Check if value is nullish (null or undefined)
 */
export function isNullish(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Check if value is a valid number (not NaN, not Infinity)
 */
export function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Check if value is a valid date
 */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !isNaN(value.getTime());
}

/**
 * Check if value is a plain object
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

/**
 * Check if string is empty or whitespace
 */
export function isEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value.trim() === '';
}

/**
 * Check if array is empty
 */
export function isEmptyArray(value: unknown): boolean {
  return Array.isArray(value) && value.length === 0;
}

/**
 * Check if object is empty
 */
export function isEmptyObject(value: unknown): boolean {
  return isPlainObject(value) && Object.keys(value).length === 0;
}
