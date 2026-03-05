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
