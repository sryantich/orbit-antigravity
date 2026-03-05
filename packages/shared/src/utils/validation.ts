/**
 * Validation utilities for common input validation patterns
 */

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

/**
 * Check if a string is empty or only whitespace
 */
export function isEmpty(value: string | null | undefined): boolean {
  return value === null || value === undefined || value.trim() === '';
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): ValidationResult {
  if (isEmpty(email)) {
    return { valid: false, message: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }

  return { valid: true };
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): ValidationResult {
  if (isEmpty(url)) {
    return { valid: false, message: 'URL is required' };
  }

  try {
    new URL(url);
    return { valid: true };
  } catch {
    return { valid: false, message: 'Invalid URL format' };
  }
}

/**
 * Validate minimum length
 */
export function hasMinLength(value: string, min: number): ValidationResult {
  if (value.length < min) {
    return { valid: false, message: `Must be at least ${min} characters` };
  }
  return { valid: true };
}

/**
 * Validate maximum length
 */
export function hasMaxLength(value: string, max: number): ValidationResult {
  if (value.length > max) {
    return { valid: false, message: `Must be no more than ${max} characters` };
  }
  return { valid: true };
}

/**
 * Validate string is within length range
 */
export function isWithinLength(value: string, min: number, max: number): ValidationResult {
  const minResult = hasMinLength(value, min);
  if (!minResult.valid) return minResult;

  const maxResult = hasMaxLength(value, max);
  if (!maxResult.valid) return maxResult;

  return { valid: true };
}

/**
 * Validate required field
 */
export function isRequired(value: unknown, fieldName: string = 'This field'): ValidationResult {
  if (value === null || value === undefined || value === '') {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true };
}

/**
 * Validate number is within range
 */
export function isInRange(value: number, min: number, max: number): ValidationResult {
  if (value < min || value > max) {
    return { valid: false, message: `Must be between ${min} and ${max}` };
  }
  return { valid: true };
}

/**
 * Validate number is positive
 */
export function isPositive(value: number): ValidationResult {
  if (value <= 0) {
    return { valid: false, message: 'Must be a positive number' };
  }
  return { valid: true };
}

/**
 * Validate number is non-negative
 */
export function isNonNegative(value: number): ValidationResult {
  if (value < 0) {
    return { valid: false, message: 'Must be zero or greater' };
  }
  return { valid: true };
}

/**
 * Validate string matches pattern
 */
export function matchesPattern(value: string, pattern: RegExp, message: string): ValidationResult {
  if (!pattern.test(value)) {
    return { valid: false, message };
  }
  return { valid: true };
}

/**
 * Validate alphanumeric string (letters and numbers only)
 */
export function isAlphanumeric(value: string): ValidationResult {
  return matchesPattern(value, /^[a-zA-Z0-9]+$/, 'Must contain only letters and numbers');
}

/**
 * Validate slug format (lowercase letters, numbers, and hyphens)
 */
export function isValidSlug(value: string): ValidationResult {
  return matchesPattern(
    value,
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    'Must be lowercase letters, numbers, and hyphens only'
  );
}

/**
 * Combine multiple validators
 */
export function validate(
  value: unknown,
  validators: Array<(value: unknown) => ValidationResult>
): ValidationResult {
  for (const validator of validators) {
    const result = validator(value);
    if (!result.valid) {
      return result;
    }
  }
  return { valid: true };
}

/**
 * Create a validator that runs multiple checks
 */
export function createValidator<T>(
  ...validators: Array<(value: T) => ValidationResult>
): (value: T) => ValidationResult {
  return (value: T) => {
    for (const validator of validators) {
      const result = validator(value);
      if (!result.valid) {
        return result;
      }
    }
    return { valid: true };
  };
}

/**
 * Validate UUID v4 format
 */
export function isValidUUID(value: string): ValidationResult {
  if (isEmpty(value)) {
    return { valid: false, message: 'UUID is required' };
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(value)) {
    return { valid: false, message: 'Invalid UUID format' };
  }

  return { valid: true };
}

/**
 * Validate CUID format (used by Prisma)
 */
export function isValidCUID(value: string): ValidationResult {
  if (isEmpty(value)) {
    return { valid: false, message: 'CUID is required' };
  }

  // CUIDs start with 'c' and are 25 characters long
  const cuidRegex = /^c[a-z0-9]{24}$/;
  if (!cuidRegex.test(value)) {
    return { valid: false, message: 'Invalid CUID format' };
  }

  return { valid: true };
}

/**
 * Validate ISO 8601 date string format
 */
export function isValidDateString(value: string): ValidationResult {
  if (isEmpty(value)) {
    return { valid: false, message: 'Date is required' };
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return { valid: false, message: 'Invalid date format' };
  }

  return { valid: true };
}

/**
 * Validate JSON string
 */
export function isValidJSON(value: string): ValidationResult {
  if (isEmpty(value)) {
    return { valid: false, message: 'JSON is required' };
  }

  try {
    JSON.parse(value);
    return { valid: true };
  } catch {
    return { valid: false, message: 'Invalid JSON format' };
  }
}

/**
 * Validate integer (no decimal places)
 */
export function isInteger(value: number): ValidationResult {
  if (!Number.isInteger(value)) {
    return { valid: false, message: 'Must be a whole number' };
  }
  return { valid: true };
}

/**
 * Validate safe integer (within JavaScript's safe integer range)
 */
export function isSafeInteger(value: number): ValidationResult {
  if (!Number.isSafeInteger(value)) {
    return { valid: false, message: 'Number is outside safe integer range' };
  }
  return { valid: true };
}
