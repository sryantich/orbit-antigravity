import { describe, it, expect } from 'vitest';
import {
  isEmpty,
  isValidEmail,
  isValidUrl,
  hasMinLength,
  hasMaxLength,
  isWithinLength,
  isRequired,
  isInRange,
  isPositive,
  isNonNegative,
  matchesPattern,
  isAlphanumeric,
  isValidSlug,
  validate,
  createValidator,
  isValidUUID,
  isValidCUID,
  isValidDateString,
  isValidJSON,
  isInteger,
  isSafeInteger,
} from './validation';

describe('isEmpty', () => {
  it('returns true for null', () => {
    expect(isEmpty(null)).toBe(true);
  });

  it('returns true for undefined', () => {
    expect(isEmpty(undefined)).toBe(true);
  });

  it('returns true for empty string', () => {
    expect(isEmpty('')).toBe(true);
  });

  it('returns true for whitespace only', () => {
    expect(isEmpty('   ')).toBe(true);
    expect(isEmpty('\t\n')).toBe(true);
  });

  it('returns false for non-empty string', () => {
    expect(isEmpty('hello')).toBe(false);
    expect(isEmpty(' hello ')).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('returns invalid for empty email', () => {
    expect(isValidEmail('')).toEqual({ valid: false, message: 'Email is required' });
  });

  it('returns valid for correct email format', () => {
    expect(isValidEmail('test@example.com')).toEqual({ valid: true });
    expect(isValidEmail('user.name@domain.co.uk')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect email format', () => {
    expect(isValidEmail('invalid')).toEqual({ valid: false, message: 'Invalid email format' });
    expect(isValidEmail('missing@domain')).toEqual({
      valid: false,
      message: 'Invalid email format',
    });
    expect(isValidEmail('@nodomain.com')).toEqual({
      valid: false,
      message: 'Invalid email format',
    });
  });
});

describe('isValidUrl', () => {
  it('returns invalid for empty URL', () => {
    expect(isValidUrl('')).toEqual({ valid: false, message: 'URL is required' });
  });

  it('returns valid for correct URL format', () => {
    expect(isValidUrl('https://example.com')).toEqual({ valid: true });
    expect(isValidUrl('http://localhost:3000')).toEqual({ valid: true });
    expect(isValidUrl('ftp://files.example.com/doc.pdf')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect URL format', () => {
    expect(isValidUrl('not-a-url')).toEqual({ valid: false, message: 'Invalid URL format' });
    expect(isValidUrl('example.com')).toEqual({ valid: false, message: 'Invalid URL format' });
  });
});

describe('hasMinLength', () => {
  it('returns valid when length meets minimum', () => {
    expect(hasMinLength('hello', 5)).toEqual({ valid: true });
    expect(hasMinLength('hello world', 5)).toEqual({ valid: true });
  });

  it('returns invalid when length below minimum', () => {
    expect(hasMinLength('hi', 5)).toEqual({
      valid: false,
      message: 'Must be at least 5 characters',
    });
  });
});

describe('hasMaxLength', () => {
  it('returns valid when length within maximum', () => {
    expect(hasMaxLength('hello', 10)).toEqual({ valid: true });
    expect(hasMaxLength('hello', 5)).toEqual({ valid: true });
  });

  it('returns invalid when length exceeds maximum', () => {
    expect(hasMaxLength('hello world', 5)).toEqual({
      valid: false,
      message: 'Must be no more than 5 characters',
    });
  });
});

describe('isWithinLength', () => {
  it('returns valid when within range', () => {
    expect(isWithinLength('hello', 3, 10)).toEqual({ valid: true });
  });

  it('returns invalid when below minimum', () => {
    expect(isWithinLength('hi', 3, 10)).toEqual({
      valid: false,
      message: 'Must be at least 3 characters',
    });
  });

  it('returns invalid when above maximum', () => {
    expect(isWithinLength('hello world!!!', 3, 10)).toEqual({
      valid: false,
      message: 'Must be no more than 10 characters',
    });
  });
});

describe('isRequired', () => {
  it('returns valid for non-empty values', () => {
    expect(isRequired('value')).toEqual({ valid: true });
    expect(isRequired(0)).toEqual({ valid: true });
    expect(isRequired(false)).toEqual({ valid: true });
  });

  it('returns invalid for null', () => {
    expect(isRequired(null)).toEqual({ valid: false, message: 'This field is required' });
  });

  it('returns invalid for undefined', () => {
    expect(isRequired(undefined)).toEqual({ valid: false, message: 'This field is required' });
  });

  it('returns invalid for empty string', () => {
    expect(isRequired('')).toEqual({ valid: false, message: 'This field is required' });
  });

  it('uses custom field name', () => {
    expect(isRequired(null, 'Email')).toEqual({ valid: false, message: 'Email is required' });
  });
});

describe('isInRange', () => {
  it('returns valid when in range', () => {
    expect(isInRange(5, 1, 10)).toEqual({ valid: true });
    expect(isInRange(1, 1, 10)).toEqual({ valid: true });
    expect(isInRange(10, 1, 10)).toEqual({ valid: true });
  });

  it('returns invalid when below range', () => {
    expect(isInRange(0, 1, 10)).toEqual({ valid: false, message: 'Must be between 1 and 10' });
  });

  it('returns invalid when above range', () => {
    expect(isInRange(11, 1, 10)).toEqual({ valid: false, message: 'Must be between 1 and 10' });
  });
});

describe('isPositive', () => {
  it('returns valid for positive numbers', () => {
    expect(isPositive(1)).toEqual({ valid: true });
    expect(isPositive(0.5)).toEqual({ valid: true });
  });

  it('returns invalid for zero', () => {
    expect(isPositive(0)).toEqual({ valid: false, message: 'Must be a positive number' });
  });

  it('returns invalid for negative numbers', () => {
    expect(isPositive(-1)).toEqual({ valid: false, message: 'Must be a positive number' });
  });
});

describe('isNonNegative', () => {
  it('returns valid for positive numbers', () => {
    expect(isNonNegative(1)).toEqual({ valid: true });
  });

  it('returns valid for zero', () => {
    expect(isNonNegative(0)).toEqual({ valid: true });
  });

  it('returns invalid for negative numbers', () => {
    expect(isNonNegative(-1)).toEqual({ valid: false, message: 'Must be zero or greater' });
  });
});

describe('matchesPattern', () => {
  it('returns valid when pattern matches', () => {
    expect(matchesPattern('abc123', /^[a-z0-9]+$/, 'Invalid')).toEqual({ valid: true });
  });

  it('returns invalid when pattern does not match', () => {
    expect(matchesPattern('abc 123', /^[a-z0-9]+$/, 'Invalid format')).toEqual({
      valid: false,
      message: 'Invalid format',
    });
  });
});

describe('isAlphanumeric', () => {
  it('returns valid for alphanumeric strings', () => {
    expect(isAlphanumeric('abc123')).toEqual({ valid: true });
    expect(isAlphanumeric('ABC')).toEqual({ valid: true });
    expect(isAlphanumeric('123')).toEqual({ valid: true });
  });

  it('returns invalid for non-alphanumeric strings', () => {
    expect(isAlphanumeric('abc 123')).toEqual({
      valid: false,
      message: 'Must contain only letters and numbers',
    });
    expect(isAlphanumeric('abc-123')).toEqual({
      valid: false,
      message: 'Must contain only letters and numbers',
    });
  });
});

describe('isValidSlug', () => {
  it('returns valid for correct slugs', () => {
    expect(isValidSlug('my-slug')).toEqual({ valid: true });
    expect(isValidSlug('slug123')).toEqual({ valid: true });
    expect(isValidSlug('a-longer-slug-here')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect slugs', () => {
    expect(isValidSlug('My-Slug')).toEqual({
      valid: false,
      message: 'Must be lowercase letters, numbers, and hyphens only',
    });
    expect(isValidSlug('slug_name')).toEqual({
      valid: false,
      message: 'Must be lowercase letters, numbers, and hyphens only',
    });
    expect(isValidSlug('-invalid')).toEqual({
      valid: false,
      message: 'Must be lowercase letters, numbers, and hyphens only',
    });
  });
});

describe('validate', () => {
  it('returns valid when all validators pass', () => {
    const validators = [
      (v: unknown) => isRequired(v),
      (v: unknown) => hasMinLength(v as string, 3),
    ];

    expect(validate('hello', validators)).toEqual({ valid: true });
  });

  it('returns first invalid result', () => {
    const validators = [
      (v: unknown) => isRequired(v),
      (v: unknown) => hasMinLength(v as string, 10),
    ];

    expect(validate('hello', validators)).toEqual({
      valid: false,
      message: 'Must be at least 10 characters',
    });
  });

  it('returns invalid immediately on first failure', () => {
    const validators = [
      () => ({ valid: false, message: 'First error' }),
      () => ({ valid: false, message: 'Second error' }),
    ];

    expect(validate('test', validators)).toEqual({
      valid: false,
      message: 'First error',
    });
  });
});

describe('createValidator', () => {
  it('creates reusable validator', () => {
    const validateUsername = createValidator<string>(
      (v) => isRequired(v, 'Username'),
      (v) => hasMinLength(v, 3),
      (v) => isAlphanumeric(v)
    );

    expect(validateUsername('john123')).toEqual({ valid: true });
    expect(validateUsername('ab')).toEqual({
      valid: false,
      message: 'Must be at least 3 characters',
    });
    expect(validateUsername('')).toEqual({ valid: false, message: 'Username is required' });
  });

  it('validates with multiple checks', () => {
    const validatePassword = createValidator<string>(
      (v) => hasMinLength(v, 8),
      (v) => hasMaxLength(v, 50)
    );

    expect(validatePassword('short')).toEqual({
      valid: false,
      message: 'Must be at least 8 characters',
    });
    expect(validatePassword('validpassword')).toEqual({ valid: true });
  });
});

describe('isValidUUID', () => {
  it('returns invalid for empty UUID', () => {
    expect(isValidUUID('')).toEqual({ valid: false, message: 'UUID is required' });
  });

  it('returns valid for correct UUID v4 format', () => {
    expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toEqual({ valid: true });
    expect(isValidUUID('f47ac10b-58cc-4372-a567-0e02b2c3d479')).toEqual({ valid: true });
  });

  it('returns valid for uppercase UUIDs', () => {
    expect(isValidUUID('550E8400-E29B-41D4-A716-446655440000')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect UUID format', () => {
    expect(isValidUUID('not-a-uuid')).toEqual({ valid: false, message: 'Invalid UUID format' });
    expect(isValidUUID('550e8400-e29b-31d4-a716-446655440000')).toEqual({
      valid: false,
      message: 'Invalid UUID format',
    }); // v3 not v4
    expect(isValidUUID('550e8400e29b41d4a716446655440000')).toEqual({
      valid: false,
      message: 'Invalid UUID format',
    }); // no dashes
  });
});

describe('isValidCUID', () => {
  it('returns invalid for empty CUID', () => {
    expect(isValidCUID('')).toEqual({ valid: false, message: 'CUID is required' });
  });

  it('returns valid for correct CUID format', () => {
    expect(isValidCUID('cjld2cjxh0000qzrmn831i7rn')).toEqual({ valid: true });
    expect(isValidCUID('cm1abc2de0000fg3h4i5j6k7l')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect CUID format', () => {
    expect(isValidCUID('not-a-cuid')).toEqual({ valid: false, message: 'Invalid CUID format' });
    expect(isValidCUID('xjld2cjxh0000qzrmn831i7rn')).toEqual({
      valid: false,
      message: 'Invalid CUID format',
    }); // doesn't start with c
    expect(isValidCUID('cjld2cjxh0000')).toEqual({
      valid: false,
      message: 'Invalid CUID format',
    }); // too short
  });
});

describe('isValidDateString', () => {
  it('returns invalid for empty date', () => {
    expect(isValidDateString('')).toEqual({ valid: false, message: 'Date is required' });
  });

  it('returns valid for ISO 8601 format', () => {
    expect(isValidDateString('2024-01-15')).toEqual({ valid: true });
    expect(isValidDateString('2024-01-15T10:30:00Z')).toEqual({ valid: true });
    expect(isValidDateString('2024-01-15T10:30:00.000Z')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect date format', () => {
    expect(isValidDateString('not-a-date')).toEqual({
      valid: false,
      message: 'Invalid date format',
    });
    expect(isValidDateString('2024-13-45')).toEqual({
      valid: false,
      message: 'Invalid date format',
    }); // invalid month/day
  });
});

describe('isValidJSON', () => {
  it('returns invalid for empty JSON', () => {
    expect(isValidJSON('')).toEqual({ valid: false, message: 'JSON is required' });
  });

  it('returns valid for correct JSON', () => {
    expect(isValidJSON('{"key": "value"}')).toEqual({ valid: true });
    expect(isValidJSON('[1, 2, 3]')).toEqual({ valid: true });
    expect(isValidJSON('"string"')).toEqual({ valid: true });
    expect(isValidJSON('123')).toEqual({ valid: true });
    expect(isValidJSON('null')).toEqual({ valid: true });
  });

  it('returns invalid for incorrect JSON', () => {
    expect(isValidJSON('{key: value}')).toEqual({ valid: false, message: 'Invalid JSON format' });
    expect(isValidJSON('undefined')).toEqual({ valid: false, message: 'Invalid JSON format' });
    expect(isValidJSON('{incomplete')).toEqual({ valid: false, message: 'Invalid JSON format' });
  });
});

describe('isInteger', () => {
  it('returns valid for integers', () => {
    expect(isInteger(42)).toEqual({ valid: true });
    expect(isInteger(0)).toEqual({ valid: true });
    expect(isInteger(-5)).toEqual({ valid: true });
  });

  it('returns invalid for non-integers', () => {
    expect(isInteger(3.14)).toEqual({ valid: false, message: 'Must be a whole number' });
    expect(isInteger(0.5)).toEqual({ valid: false, message: 'Must be a whole number' });
  });
});

describe('isSafeInteger', () => {
  it('returns valid for safe integers', () => {
    expect(isSafeInteger(42)).toEqual({ valid: true });
    expect(isSafeInteger(Number.MAX_SAFE_INTEGER)).toEqual({ valid: true });
    expect(isSafeInteger(Number.MIN_SAFE_INTEGER)).toEqual({ valid: true });
  });

  it('returns invalid for unsafe integers', () => {
    expect(isSafeInteger(Number.MAX_SAFE_INTEGER + 1)).toEqual({
      valid: false,
      message: 'Number is outside safe integer range',
    });
    expect(isSafeInteger(Number.MIN_SAFE_INTEGER - 1)).toEqual({
      valid: false,
      message: 'Number is outside safe integer range',
    });
  });

  it('returns invalid for non-integers', () => {
    expect(isSafeInteger(3.14)).toEqual({
      valid: false,
      message: 'Number is outside safe integer range',
    });
  });
});
