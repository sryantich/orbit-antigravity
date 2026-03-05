import { describe, it, expect } from 'vitest';
import {
  string,
  number,
  integer,
  boolean,
  array,
  object,
  enumOf,
  literal,
  optional,
  nullable,
  withDefault,
  validate,
  validateOrThrow,
  isValid,
  applyDefaults,
  stripUnknown,
  formatErrors,
  getFirstError,
  email,
  url,
  uuid,
  dateString,
  nonEmptyString,
  positiveInteger,
  nonNegativeInteger,
  oneOf,
  allOf,
  when,
} from './schema';

describe('Schema Validation', () => {
  describe('Schema Builders', () => {
    describe('string', () => {
      it('validates strings', () => {
        const schema = string();
        expect(validate('hello', schema).valid).toBe(true);
        expect(validate(123, schema).valid).toBe(false);
      });

      it('validates minLength', () => {
        const schema = string({ minLength: 3 });
        expect(validate('hello', schema).valid).toBe(true);
        expect(validate('ab', schema).valid).toBe(false);
      });

      it('validates maxLength', () => {
        const schema = string({ maxLength: 5 });
        expect(validate('hello', schema).valid).toBe(true);
        expect(validate('hello world', schema).valid).toBe(false);
      });

      it('validates pattern', () => {
        const schema = string({ pattern: /^[a-z]+$/ });
        expect(validate('hello', schema).valid).toBe(true);
        expect(validate('Hello123', schema).valid).toBe(false);
      });

      it('validates pattern as string', () => {
        const schema = string({ pattern: '^[0-9]+$' });
        expect(validate('123', schema).valid).toBe(true);
        expect(validate('abc', schema).valid).toBe(false);
      });
    });

    describe('number', () => {
      it('validates numbers', () => {
        const schema = number();
        expect(validate(42, schema).valid).toBe(true);
        expect(validate(3.14, schema).valid).toBe(true);
        expect(validate('42', schema).valid).toBe(false);
      });

      it('validates min', () => {
        const schema = number({ min: 0 });
        expect(validate(5, schema).valid).toBe(true);
        expect(validate(-1, schema).valid).toBe(false);
      });

      it('validates max', () => {
        const schema = number({ max: 100 });
        expect(validate(50, schema).valid).toBe(true);
        expect(validate(150, schema).valid).toBe(false);
      });

      it('validates positive', () => {
        const schema = number({ positive: true });
        expect(validate(5, schema).valid).toBe(true);
        expect(validate(0, schema).valid).toBe(false);
        expect(validate(-5, schema).valid).toBe(false);
      });
    });

    describe('integer', () => {
      it('validates integers', () => {
        const schema = integer();
        expect(validate(42, schema).valid).toBe(true);
        expect(validate(3.14, schema).valid).toBe(false);
      });
    });

    describe('boolean', () => {
      it('validates booleans', () => {
        const schema = boolean();
        expect(validate(true, schema).valid).toBe(true);
        expect(validate(false, schema).valid).toBe(true);
        expect(validate('true', schema).valid).toBe(false);
      });
    });

    describe('array', () => {
      it('validates arrays', () => {
        const schema = array();
        expect(validate([1, 2, 3], schema).valid).toBe(true);
        expect(validate('not array', schema).valid).toBe(false);
      });

      it('validates array items', () => {
        const schema = array(number());
        expect(validate([1, 2, 3], schema).valid).toBe(true);
        expect(validate([1, 'two', 3], schema).valid).toBe(false);
      });

      it('validates minLength', () => {
        const schema = array(number(), { minLength: 2 });
        expect(validate([1, 2], schema).valid).toBe(true);
        expect(validate([1], schema).valid).toBe(false);
      });

      it('validates maxLength', () => {
        const schema = array(number(), { maxLength: 3 });
        expect(validate([1, 2], schema).valid).toBe(true);
        expect(validate([1, 2, 3, 4], schema).valid).toBe(false);
      });
    });

    describe('object', () => {
      it('validates objects', () => {
        const schema = object();
        expect(validate({ a: 1 }, schema).valid).toBe(true);
        expect(validate('not object', schema).valid).toBe(false);
        expect(validate([1, 2], schema).valid).toBe(false);
      });

      it('validates properties', () => {
        const schema = object({
          name: string(),
          age: number(),
        });

        expect(validate({ name: 'Alice', age: 30 }, schema).valid).toBe(true);
        expect(validate({ name: 'Alice', age: 'thirty' }, schema).valid).toBe(false);
      });

      it('validates required properties', () => {
        const schema = object({
          name: string(),
          age: number(),
        });

        expect(validate({ name: 'Alice' }, schema).valid).toBe(false);
      });

      it('allows optional properties', () => {
        const schema = object({
          name: string(),
          age: optional(number()),
        });

        expect(validate({ name: 'Alice' }, schema).valid).toBe(true);
      });

      it('validates additionalProperties: false', () => {
        const schema = object({ name: string() }, { additionalProperties: false });

        expect(validate({ name: 'Alice' }, schema).valid).toBe(true);
        expect(validate({ name: 'Alice', extra: true }, schema).valid).toBe(false);
      });

      it('validates additionalProperties with schema', () => {
        const schema = object({ name: string() }, { additionalProperties: number() });

        expect(validate({ name: 'Alice', score: 100 }, schema).valid).toBe(true);
        expect(validate({ name: 'Alice', score: 'high' }, schema).valid).toBe(false);
      });
    });

    describe('enumOf', () => {
      it('validates enum values', () => {
        const schema = enumOf(['a', 'b', 'c']);
        expect(validate('a', schema).valid).toBe(true);
        expect(validate('d', schema).valid).toBe(false);
      });

      it('works with numbers', () => {
        const schema = enumOf([1, 2, 3]);
        expect(validate(1, schema).valid).toBe(true);
        expect(validate(4, schema).valid).toBe(false);
      });
    });

    describe('literal', () => {
      it('validates literal values', () => {
        const schema = literal('active');
        expect(validate('active', schema).valid).toBe(true);
        expect(validate('inactive', schema).valid).toBe(false);
      });
    });

    describe('nullable', () => {
      it('allows null values', () => {
        const schema = nullable(string());
        expect(validate('hello', schema).valid).toBe(true);
        expect(validate(null, schema).valid).toBe(true);
      });

      it('without nullable, null is invalid', () => {
        const schema = string();
        expect(validate(null, schema).valid).toBe(false);
      });
    });

    describe('withDefault', () => {
      it('adds default value', () => {
        const schema = withDefault(string(), 'default');
        expect(schema.default).toBe('default');
      });
    });
  });

  describe('Validation Functions', () => {
    describe('validate', () => {
      it('returns valid result for valid data', () => {
        const schema = string();
        const result = validate('hello', schema);
        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);
      });

      it('returns errors for invalid data', () => {
        const schema = string();
        const result = validate(123, schema);
        expect(result.valid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
      });

      it('includes path in errors', () => {
        const schema = object({
          user: object({
            name: string(),
          }),
        });

        const result = validate({ user: { name: 123 } }, schema);
        expect(result.errors[0].path).toBe('user.name');
      });

      it('validates nested arrays', () => {
        const schema = array(object({ id: number() }));
        const result = validate([{ id: 1 }, { id: 'two' }], schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0].path).toBe('[1].id');
      });
    });

    describe('validateOrThrow', () => {
      it('does not throw for valid data', () => {
        const schema = string();
        expect(() => validateOrThrow('hello', schema)).not.toThrow();
      });

      it('throws for invalid data', () => {
        const schema = string();
        expect(() => validateOrThrow(123, schema)).toThrow();
      });

      it('uses custom error message', () => {
        const schema = string();
        expect(() => validateOrThrow(123, schema, 'Custom error')).toThrow('Custom error');
      });
    });

    describe('isValid', () => {
      it('returns true for valid data', () => {
        const schema = number();
        expect(isValid(42, schema)).toBe(true);
      });

      it('returns false for invalid data', () => {
        const schema = number();
        expect(isValid('hello', schema)).toBe(false);
      });
    });

    describe('applyDefaults', () => {
      it('applies top-level defaults', () => {
        const schema = { type: 'string', default: 'default' } as const;
        expect(applyDefaults(undefined, schema)).toBe('default');
      });

      it('applies nested defaults', () => {
        const schema = object({
          name: withDefault(string(), 'Unknown'),
          settings: object({
            theme: withDefault(string(), 'dark'),
          }),
        });

        const result = applyDefaults({ settings: {} }, schema);
        expect(result).toEqual({
          name: 'Unknown',
          settings: { theme: 'dark' },
        });
      });

      it('preserves existing values', () => {
        const schema = object({
          name: withDefault(string(), 'Unknown'),
        });

        const result = applyDefaults({ name: 'Alice' }, schema);
        expect(result).toEqual({ name: 'Alice' });
      });
    });

    describe('stripUnknown', () => {
      it('removes unknown properties', () => {
        const schema = object({
          name: string(),
          age: number(),
        });

        const result = stripUnknown({ name: 'Alice', age: 30, extra: true }, schema);
        expect(result).toEqual({ name: 'Alice', age: 30 });
      });

      it('handles nested objects', () => {
        const schema = object({
          user: object({
            name: string(),
          }),
        });

        const result = stripUnknown({ user: { name: 'Alice', extra: true } }, schema);
        expect(result).toEqual({ user: { name: 'Alice' } });
      });
    });

    describe('formatErrors', () => {
      it('formats errors as string', () => {
        const errors = [
          { path: 'name', message: 'Required' },
          { path: 'age', message: 'Must be number' },
        ];
        const result = formatErrors(errors);
        expect(result).toBe('name: Required\nage: Must be number');
      });
    });

    describe('getFirstError', () => {
      it('returns first error message', () => {
        const result = { valid: false, errors: [{ path: 'name', message: 'Required' }] };
        expect(getFirstError(result)).toBe('Required');
      });

      it('returns null for valid result', () => {
        const result = { valid: true, errors: [] };
        expect(getFirstError(result)).toBeNull();
      });
    });
  });

  describe('Common Validators', () => {
    describe('email', () => {
      it('validates email format', () => {
        const schema = email();
        expect(isValid('test@example.com', schema)).toBe(true);
        expect(isValid('invalid-email', schema)).toBe(false);
      });
    });

    describe('url', () => {
      it('validates URL format', () => {
        const schema = url();
        expect(isValid('https://example.com', schema)).toBe(true);
        expect(isValid('not-a-url', schema)).toBe(false);
      });
    });

    describe('uuid', () => {
      it('validates UUID format', () => {
        const schema = uuid();
        expect(isValid('550e8400-e29b-41d4-a716-446655440000', schema)).toBe(true);
        expect(isValid('not-a-uuid', schema)).toBe(false);
      });
    });

    describe('dateString', () => {
      it('validates date string format', () => {
        const schema = dateString();
        expect(isValid('2024-01-15', schema)).toBe(true);
        expect(isValid('not-a-date', schema)).toBe(false);
      });
    });

    describe('nonEmptyString', () => {
      it('validates non-empty strings', () => {
        const schema = nonEmptyString();
        expect(isValid('hello', schema)).toBe(true);
        expect(isValid('', schema)).toBe(false);
      });
    });

    describe('positiveInteger', () => {
      it('validates positive integers', () => {
        const schema = positiveInteger();
        expect(isValid(5, schema)).toBe(true);
        expect(isValid(0, schema)).toBe(false);
        expect(isValid(-5, schema)).toBe(false);
        expect(isValid(3.14, schema)).toBe(false);
      });
    });

    describe('nonNegativeInteger', () => {
      it('validates non-negative integers', () => {
        const schema = nonNegativeInteger();
        expect(isValid(5, schema)).toBe(true);
        expect(isValid(0, schema)).toBe(true);
        expect(isValid(-5, schema)).toBe(false);
      });
    });
  });

  describe('Schema Composition', () => {
    describe('oneOf', () => {
      it('validates if any schema matches', () => {
        const schema = oneOf(string(), number());
        expect(isValid('hello', schema)).toBe(true);
        expect(isValid(42, schema)).toBe(true);
        expect(isValid(true, schema)).toBe(false);
      });
    });

    describe('allOf', () => {
      it('validates if all schemas match', () => {
        const schema = allOf(number({ min: 0 }), number({ max: 100 }));
        expect(isValid(50, schema)).toBe(true);
        expect(isValid(150, schema)).toBe(false);
        expect(isValid(-10, schema)).toBe(false);
      });
    });

    describe('when', () => {
      it('applies conditional schema', () => {
        const schema = when(
          (v) => typeof v === 'string',
          string({ minLength: 3 }),
          number({ min: 0 })
        );

        expect(isValid('hello', schema)).toBe(true);
        expect(isValid('ab', schema)).toBe(false);
        expect(isValid(5, schema)).toBe(true);
        expect(isValid(-5, schema)).toBe(false);
      });

      it('works without else schema', () => {
        const schema = when((v) => typeof v === 'string', string({ minLength: 3 }));

        expect(isValid('hello', schema)).toBe(true);
        expect(isValid('ab', schema)).toBe(false);
        expect(isValid(123, schema)).toBe(true); // No else schema, passes
      });
    });
  });

  describe('Custom Validation', () => {
    it('supports custom validators', () => {
      const schema = {
        type: 'number' as const,
        custom: (value: unknown, path: string) => {
          if (typeof value === 'number' && value % 2 !== 0) {
            return { path, message: 'Must be even' };
          }
          return null;
        },
      };

      expect(isValid(4, schema)).toBe(true);
      expect(isValid(5, schema)).toBe(false);
    });
  });

  describe('Complex Schemas', () => {
    it('validates user registration schema', () => {
      const schema = object({
        username: string({ minLength: 3, maxLength: 20, pattern: /^[a-z0-9_]+$/ }),
        email: email(),
        password: string({ minLength: 8 }),
        age: optional(integer({ min: 13 })),
        settings: object({
          newsletter: boolean(),
          theme: enumOf(['light', 'dark', 'system']),
        }),
      });

      const validData = {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'secure123',
        settings: {
          newsletter: true,
          theme: 'dark',
        },
      };

      const invalidData = {
        username: 'JD', // Too short
        email: 'not-an-email',
        password: 'short',
        settings: {
          newsletter: 'yes', // Should be boolean
          theme: 'invalid',
        },
      };

      expect(isValid(validData, schema)).toBe(true);
      expect(isValid(invalidData, schema)).toBe(false);

      const result = validate(invalidData, schema);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('validates API response schema', () => {
      const schema = object({
        success: boolean(),
        data: nullable(
          array(
            object({
              id: positiveInteger(),
              name: nonEmptyString(),
              tags: array(string()),
            })
          )
        ),
        error: nullable(
          object({
            code: string(),
            message: string(),
          })
        ),
      });

      const successResponse = {
        success: true,
        data: [
          { id: 1, name: 'Item 1', tags: ['a', 'b'] },
          { id: 2, name: 'Item 2', tags: [] },
        ],
        error: null,
      };

      const errorResponse = {
        success: false,
        data: null,
        error: { code: 'NOT_FOUND', message: 'Resource not found' },
      };

      expect(isValid(successResponse, schema)).toBe(true);
      expect(isValid(errorResponse, schema)).toBe(true);
    });
  });
});
