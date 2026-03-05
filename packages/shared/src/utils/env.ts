/**
 * Environment configuration utilities
 */

import { type Result, ok, err } from './result';

// ============================================
// Types
// ============================================

export interface EnvError {
  variable: string;
  message: string;
}

export type EnvParser<T> = (value: string) => T | undefined;

export interface EnvOptions<T> {
  required?: boolean;
  default?: T;
  parser?: EnvParser<T>;
  validator?: (value: T) => boolean;
  description?: string;
}

export interface EnvSchema {
  [key: string]: EnvOptions<unknown>;
}

export type EnvValues<S extends EnvSchema> = {
  [K in keyof S]: S[K] extends EnvOptions<infer T> ? T : never;
};

// ============================================
// Parsers
// ============================================

/**
 * Parse string value (identity)
 */
export function parseString(value: string): string {
  return value;
}

/**
 * Parse integer value
 */
export function parseInt(value: string): number | undefined {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

/**
 * Parse float value
 */
export function parseFloat(value: string): number | undefined {
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

/**
 * Parse boolean value
 */
export function parseBoolean(value: string): boolean | undefined {
  const lower = value.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(lower)) return true;
  if (['false', '0', 'no', 'off'].includes(lower)) return false;
  return undefined;
}

/**
 * Parse JSON value
 */
export function parseJson<T = unknown>(value: string): T | undefined {
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

/**
 * Parse comma-separated list
 */
export function parseList(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parse URL value
 */
export function parseUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

/**
 * Create enum parser
 */
export function createEnumParser<T extends string>(values: readonly T[]): EnvParser<T> {
  return (value: string): T | undefined => {
    return values.includes(value as T) ? (value as T) : undefined;
  };
}

/**
 * Create regex parser
 */
export function createRegexParser(pattern: RegExp): EnvParser<string> {
  return (value: string): string | undefined => {
    return pattern.test(value) ? value : undefined;
  };
}

// ============================================
// Validators
// ============================================

/**
 * Create range validator for numbers
 */
export function createRangeValidator(min: number, max: number): (value: number) => boolean {
  return (value: number) => value >= min && value <= max;
}

/**
 * Create min length validator for strings
 */
export function createMinLengthValidator(min: number): (value: string) => boolean {
  return (value: string) => value.length >= min;
}

/**
 * Create max length validator for strings
 */
export function createMaxLengthValidator(max: number): (value: string) => boolean {
  return (value: string) => value.length <= max;
}

/**
 * Create pattern validator for strings
 */
export function createPatternValidator(pattern: RegExp): (value: string) => boolean {
  return (value: string) => pattern.test(value);
}

// ============================================
// Environment Access
// ============================================

/**
 * Get environment variable value
 */
export function getEnvValue(key: string): string | undefined {
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key];
  }
  return undefined;
}

/**
 * Check if running in specific environment
 */
export function isEnv(env: string): boolean {
  const nodeEnv = getEnvValue('NODE_ENV');
  return nodeEnv?.toLowerCase() === env.toLowerCase();
}

/**
 * Check if running in development
 */
export function isDevelopment(): boolean {
  return isEnv('development');
}

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return isEnv('production');
}

/**
 * Check if running in test
 */
export function isTest(): boolean {
  return isEnv('test');
}

// ============================================
// Single Variable Functions
// ============================================

/**
 * Get required string environment variable
 */
export function requireEnv(key: string): Result<string, EnvError> {
  const value = getEnvValue(key);
  if (value === undefined || value === '') {
    return err({ variable: key, message: `Required environment variable ${key} is not set` });
  }
  return ok(value);
}

/**
 * Get optional string environment variable with default
 */
export function getEnv(key: string, defaultValue: string): string {
  const value = getEnvValue(key);
  return value !== undefined && value !== '' ? value : defaultValue;
}

/**
 * Get optional string environment variable
 */
export function getEnvOptional(key: string): string | undefined {
  const value = getEnvValue(key);
  return value !== undefined && value !== '' ? value : undefined;
}

/**
 * Get required integer environment variable
 */
export function requireEnvInt(key: string): Result<number, EnvError> {
  const result = requireEnv(key);
  if (!result.ok) return result;

  const parsed = parseInt(result.value);
  if (parsed === undefined) {
    return err({ variable: key, message: `Environment variable ${key} must be a valid integer` });
  }
  return ok(parsed);
}

/**
 * Get optional integer environment variable with default
 */
export function getEnvInt(key: string, defaultValue: number): number {
  const value = getEnvValue(key);
  if (value === undefined || value === '') return defaultValue;

  const parsed = parseInt(value);
  return parsed !== undefined ? parsed : defaultValue;
}

/**
 * Get required boolean environment variable
 */
export function requireEnvBool(key: string): Result<boolean, EnvError> {
  const result = requireEnv(key);
  if (!result.ok) return result;

  const parsed = parseBoolean(result.value);
  if (parsed === undefined) {
    return err({ variable: key, message: `Environment variable ${key} must be a valid boolean` });
  }
  return ok(parsed);
}

/**
 * Get optional boolean environment variable with default
 */
export function getEnvBool(key: string, defaultValue: boolean): boolean {
  const value = getEnvValue(key);
  if (value === undefined || value === '') return defaultValue;

  const parsed = parseBoolean(value);
  return parsed !== undefined ? parsed : defaultValue;
}

/**
 * Get required URL environment variable
 */
export function requireEnvUrl(key: string): Result<URL, EnvError> {
  const result = requireEnv(key);
  if (!result.ok) return result;

  const parsed = parseUrl(result.value);
  if (parsed === undefined) {
    return err({ variable: key, message: `Environment variable ${key} must be a valid URL` });
  }
  return ok(parsed);
}

/**
 * Get environment variable as list
 */
export function getEnvList(key: string, defaultValue: string[] = []): string[] {
  const value = getEnvValue(key);
  if (value === undefined || value === '') return defaultValue;
  return parseList(value);
}

/**
 * Get environment variable with custom parser
 */
export function getEnvParsed<T>(key: string, parser: EnvParser<T>, defaultValue: T): T {
  const value = getEnvValue(key);
  if (value === undefined || value === '') return defaultValue;

  const parsed = parser(value);
  return parsed !== undefined ? parsed : defaultValue;
}

/**
 * Require environment variable with custom parser
 */
export function requireEnvParsed<T>(
  key: string,
  parser: EnvParser<T>,
  typeName: string
): Result<T, EnvError> {
  const result = requireEnv(key);
  if (!result.ok) return result;

  const parsed = parser(result.value);
  if (parsed === undefined) {
    return err({
      variable: key,
      message: `Environment variable ${key} must be a valid ${typeName}`,
    });
  }
  return ok(parsed);
}

// ============================================
// Schema Validation
// ============================================

/**
 * Validate environment against schema
 */
export function validateEnv<S extends EnvSchema>(schema: S): Result<EnvValues<S>, EnvError[]> {
  const errors: EnvError[] = [];
  const values: Record<string, unknown> = {};

  for (const [key, options] of Object.entries(schema)) {
    const rawValue = getEnvValue(key);
    const hasValue = rawValue !== undefined && rawValue !== '';

    // Check required
    if (options.required && !hasValue) {
      errors.push({
        variable: key,
        message: `Required environment variable ${key} is not set`,
      });
      continue;
    }

    // Use default if no value
    if (!hasValue) {
      if (options.default !== undefined) {
        values[key] = options.default;
      }
      continue;
    }

    // Parse value
    let parsedValue: unknown = rawValue;
    if (options.parser) {
      parsedValue = options.parser(rawValue);
      if (parsedValue === undefined) {
        errors.push({
          variable: key,
          message: `Environment variable ${key} has invalid format`,
        });
        continue;
      }
    }

    // Validate value
    if (options.validator && !options.validator(parsedValue as never)) {
      errors.push({
        variable: key,
        message: `Environment variable ${key} failed validation`,
      });
      continue;
    }

    values[key] = parsedValue;
  }

  if (errors.length > 0) {
    return err(errors);
  }

  return ok(values as EnvValues<S>);
}

/**
 * Format environment errors for display
 */
export function formatEnvErrors(errors: EnvError[]): string {
  return errors.map((e) => `  - ${e.variable}: ${e.message}`).join('\n');
}

/**
 * Validate and throw on error
 */
export function validateEnvOrThrow<S extends EnvSchema>(schema: S): EnvValues<S> {
  const result = validateEnv(schema);
  if (!result.ok) {
    throw new Error(`Environment validation failed:\n${formatEnvErrors(result.error)}`);
  }
  return result.value;
}

// ============================================
// Environment Builders
// ============================================

/**
 * Define a required string environment variable
 */
export function envString(description?: string): EnvOptions<string> {
  return { required: true, parser: parseString, description };
}

/**
 * Define an optional string environment variable
 */
export function envStringOptional(defaultValue?: string, description?: string): EnvOptions<string> {
  return { required: false, default: defaultValue, parser: parseString, description };
}

/**
 * Define a required integer environment variable
 */
export function envInt(description?: string): EnvOptions<number> {
  return { required: true, parser: parseInt, description };
}

/**
 * Define an optional integer environment variable
 */
export function envIntOptional(defaultValue?: number, description?: string): EnvOptions<number> {
  return { required: false, default: defaultValue, parser: parseInt, description };
}

/**
 * Define a required boolean environment variable
 */
export function envBool(description?: string): EnvOptions<boolean> {
  return { required: true, parser: parseBoolean, description };
}

/**
 * Define an optional boolean environment variable
 */
export function envBoolOptional(defaultValue?: boolean, description?: string): EnvOptions<boolean> {
  return { required: false, default: defaultValue, parser: parseBoolean, description };
}

/**
 * Define a required URL environment variable
 */
export function envUrl(description?: string): EnvOptions<URL> {
  return { required: true, parser: parseUrl, description };
}

/**
 * Define an optional URL environment variable
 */
export function envUrlOptional(defaultValue?: URL, description?: string): EnvOptions<URL> {
  return { required: false, default: defaultValue, parser: parseUrl, description };
}

/**
 * Define a required enum environment variable
 */
export function envEnum<T extends string>(
  values: readonly T[],
  description?: string
): EnvOptions<T> {
  return { required: true, parser: createEnumParser(values), description };
}

/**
 * Define an optional enum environment variable
 */
export function envEnumOptional<T extends string>(
  values: readonly T[],
  defaultValue?: T,
  description?: string
): EnvOptions<T> {
  return { required: false, default: defaultValue, parser: createEnumParser(values), description };
}
