import { describe, it, expect } from 'vitest';
import {
  assert,
  assertDefined,
  assertNotNull,
  assertNotUndefined,
  assertNever,
  unreachable,
  assertString,
  assertNumber,
  assertFiniteNumber,
  assertInteger,
  assertBoolean,
  assertFunction,
  assertObject,
  assertArray,
  assertInRange,
  assertPositive,
  assertNonNegative,
  assertNonEmptyString,
  assertNonEmptyArray,
  assertMatches,
  assertHasProperty,
  invariant,
  precondition,
  postcondition,
  check,
  isDefined,
  isNullish,
  isAssertionError,
  withAssertions,
  createTypeAssertion,
  type AssertionError,
} from './assert';

describe('Assert Utilities', () => {
  describe('Core Assertions', () => {
    describe('assert', () => {
      it('does not throw when condition is true', () => {
        expect(() => assert(true)).not.toThrow();
        expect(() => assert(1)).not.toThrow();
        expect(() => assert('string')).not.toThrow();
        expect(() => assert({})).not.toThrow();
      });

      it('throws when condition is false', () => {
        expect(() => assert(false)).toThrow('Assertion failed');
        expect(() => assert(0)).toThrow('Assertion failed');
        expect(() => assert('')).toThrow('Assertion failed');
        expect(() => assert(null)).toThrow('Assertion failed');
        expect(() => assert(undefined)).toThrow('Assertion failed');
      });

      it('uses custom message', () => {
        expect(() => assert(false, 'Custom error')).toThrow('Custom error');
      });

      it('throws AssertionError with code', () => {
        try {
          assert(false);
        } catch (e) {
          expect(isAssertionError(e)).toBe(true);
          expect((e as AssertionError).code).toBe('ASSERTION_FAILED');
          expect((e as Error).name).toBe('AssertionError');
        }
      });
    });

    describe('assertDefined', () => {
      it('does not throw for defined values', () => {
        expect(() => assertDefined(0)).not.toThrow();
        expect(() => assertDefined('')).not.toThrow();
        expect(() => assertDefined(false)).not.toThrow();
        expect(() => assertDefined({})).not.toThrow();
      });

      it('throws for null', () => {
        expect(() => assertDefined(null)).toThrow('Expected value to be defined');
      });

      it('throws for undefined', () => {
        expect(() => assertDefined(undefined)).toThrow('Expected value to be defined');
      });

      it('uses custom message', () => {
        expect(() => assertDefined(null, 'Value required')).toThrow('Value required');
      });
    });

    describe('assertNotNull', () => {
      it('does not throw for non-null values', () => {
        expect(() => assertNotNull(0)).not.toThrow();
        expect(() => assertNotNull(undefined)).not.toThrow();
        expect(() => assertNotNull('')).not.toThrow();
      });

      it('throws for null', () => {
        expect(() => assertNotNull(null)).toThrow('Expected value to not be null');
      });
    });

    describe('assertNotUndefined', () => {
      it('does not throw for defined values', () => {
        expect(() => assertNotUndefined(0)).not.toThrow();
        expect(() => assertNotUndefined(null)).not.toThrow();
        expect(() => assertNotUndefined('')).not.toThrow();
      });

      it('throws for undefined', () => {
        expect(() => assertNotUndefined(undefined)).toThrow('Expected value to not be undefined');
      });
    });

    describe('assertNever', () => {
      it('always throws', () => {
        // This is for exhaustiveness checking in switch statements
        const value = 'unexpected' as never;
        expect(() => assertNever(value)).toThrow('Unexpected value: "unexpected"');
      });

      it('uses custom message', () => {
        const value = 42 as never;
        expect(() => assertNever(value, 'Should not reach here')).toThrow('Should not reach here');
      });
    });

    describe('unreachable', () => {
      it('always throws', () => {
        expect(() => unreachable()).toThrow('Reached unreachable code');
      });

      it('uses custom message', () => {
        expect(() => unreachable('This should never happen')).toThrow('This should never happen');
      });
    });
  });

  describe('Type Assertions', () => {
    describe('assertString', () => {
      it('does not throw for strings', () => {
        expect(() => assertString('')).not.toThrow();
        expect(() => assertString('hello')).not.toThrow();
      });

      it('throws for non-strings', () => {
        expect(() => assertString(123)).toThrow('Expected string, got number');
        expect(() => assertString(null)).toThrow('Expected string, got object');
        expect(() => assertString(undefined)).toThrow('Expected string, got undefined');
      });
    });

    describe('assertNumber', () => {
      it('does not throw for numbers', () => {
        expect(() => assertNumber(0)).not.toThrow();
        expect(() => assertNumber(42)).not.toThrow();
        expect(() => assertNumber(-1.5)).not.toThrow();
        expect(() => assertNumber(Infinity)).not.toThrow();
      });

      it('throws for NaN', () => {
        expect(() => assertNumber(NaN)).toThrow('Expected number');
      });

      it('throws for non-numbers', () => {
        expect(() => assertNumber('42')).toThrow('Expected number, got string');
        expect(() => assertNumber(null)).toThrow('Expected number, got object');
      });
    });

    describe('assertFiniteNumber', () => {
      it('does not throw for finite numbers', () => {
        expect(() => assertFiniteNumber(0)).not.toThrow();
        expect(() => assertFiniteNumber(42)).not.toThrow();
        expect(() => assertFiniteNumber(-1.5)).not.toThrow();
      });

      it('throws for Infinity', () => {
        expect(() => assertFiniteNumber(Infinity)).toThrow('Expected finite number');
        expect(() => assertFiniteNumber(-Infinity)).toThrow('Expected finite number');
      });

      it('throws for NaN', () => {
        expect(() => assertFiniteNumber(NaN)).toThrow('Expected finite number');
      });
    });

    describe('assertInteger', () => {
      it('does not throw for integers', () => {
        expect(() => assertInteger(0)).not.toThrow();
        expect(() => assertInteger(42)).not.toThrow();
        expect(() => assertInteger(-100)).not.toThrow();
      });

      it('throws for floats', () => {
        expect(() => assertInteger(1.5)).toThrow('Expected integer');
        expect(() => assertInteger(0.1)).toThrow('Expected integer');
      });

      it('throws for non-numbers', () => {
        expect(() => assertInteger('42')).toThrow('Expected integer');
      });
    });

    describe('assertBoolean', () => {
      it('does not throw for booleans', () => {
        expect(() => assertBoolean(true)).not.toThrow();
        expect(() => assertBoolean(false)).not.toThrow();
      });

      it('throws for non-booleans', () => {
        expect(() => assertBoolean(1)).toThrow('Expected boolean, got number');
        expect(() => assertBoolean('true')).toThrow('Expected boolean, got string');
        expect(() => assertBoolean(null)).toThrow('Expected boolean, got object');
      });
    });

    describe('assertFunction', () => {
      it('does not throw for functions', () => {
        expect(() => assertFunction(() => {})).not.toThrow();
        expect(() => assertFunction(function named() {})).not.toThrow();
        expect(() => assertFunction(Math.max)).not.toThrow();
      });

      it('throws for non-functions', () => {
        expect(() => assertFunction({})).toThrow('Expected function, got object');
        expect(() => assertFunction(null)).toThrow('Expected function, got object');
      });
    });

    describe('assertObject', () => {
      it('does not throw for objects', () => {
        expect(() => assertObject({})).not.toThrow();
        expect(() => assertObject({ key: 'value' })).not.toThrow();
        expect(() => assertObject([])).not.toThrow();
      });

      it('throws for null', () => {
        expect(() => assertObject(null)).toThrow('Expected object, got null');
      });

      it('throws for non-objects', () => {
        expect(() => assertObject('string')).toThrow('Expected object, got string');
        expect(() => assertObject(42)).toThrow('Expected object, got number');
      });
    });

    describe('assertArray', () => {
      it('does not throw for arrays', () => {
        expect(() => assertArray([])).not.toThrow();
        expect(() => assertArray([1, 2, 3])).not.toThrow();
      });

      it('throws for non-arrays', () => {
        expect(() => assertArray({})).toThrow('Expected array, got object');
        expect(() => assertArray('string')).toThrow('Expected array, got string');
        expect(() => assertArray(null)).toThrow('Expected array, got object');
      });
    });
  });

  describe('Value Assertions', () => {
    describe('assertInRange', () => {
      it('does not throw for values in range', () => {
        expect(() => assertInRange(5, 0, 10)).not.toThrow();
        expect(() => assertInRange(0, 0, 10)).not.toThrow();
        expect(() => assertInRange(10, 0, 10)).not.toThrow();
        expect(() => assertInRange(-5, -10, 0)).not.toThrow();
      });

      it('throws for values out of range', () => {
        expect(() => assertInRange(-1, 0, 10)).toThrow('Expected -1 to be in range [0, 10]');
        expect(() => assertInRange(11, 0, 10)).toThrow('Expected 11 to be in range [0, 10]');
      });
    });

    describe('assertPositive', () => {
      it('does not throw for positive numbers', () => {
        expect(() => assertPositive(1)).not.toThrow();
        expect(() => assertPositive(0.001)).not.toThrow();
        expect(() => assertPositive(Infinity)).not.toThrow();
      });

      it('throws for zero', () => {
        expect(() => assertPositive(0)).toThrow('Expected positive number, got 0');
      });

      it('throws for negative numbers', () => {
        expect(() => assertPositive(-1)).toThrow('Expected positive number, got -1');
      });
    });

    describe('assertNonNegative', () => {
      it('does not throw for non-negative numbers', () => {
        expect(() => assertNonNegative(0)).not.toThrow();
        expect(() => assertNonNegative(1)).not.toThrow();
        expect(() => assertNonNegative(100)).not.toThrow();
      });

      it('throws for negative numbers', () => {
        expect(() => assertNonNegative(-1)).toThrow('Expected non-negative number, got -1');
        expect(() => assertNonNegative(-0.001)).toThrow('Expected non-negative number');
      });
    });

    describe('assertNonEmptyString', () => {
      it('does not throw for non-empty strings', () => {
        expect(() => assertNonEmptyString('hello')).not.toThrow();
        expect(() => assertNonEmptyString(' ')).not.toThrow();
      });

      it('throws for empty strings', () => {
        expect(() => assertNonEmptyString('')).toThrow('Expected non-empty string');
      });

      it('throws for non-strings', () => {
        expect(() => assertNonEmptyString(null)).toThrow('Expected non-empty string');
        expect(() => assertNonEmptyString(123)).toThrow('Expected non-empty string');
      });
    });

    describe('assertNonEmptyArray', () => {
      it('does not throw for non-empty arrays', () => {
        expect(() => assertNonEmptyArray([1])).not.toThrow();
        expect(() => assertNonEmptyArray([1, 2, 3])).not.toThrow();
      });

      it('throws for empty arrays', () => {
        expect(() => assertNonEmptyArray([])).toThrow('Expected non-empty array');
      });
    });

    describe('assertMatches', () => {
      it('does not throw when pattern matches', () => {
        expect(() => assertMatches('hello', /^h/)).not.toThrow();
        expect(() => assertMatches('test123', /\d+/)).not.toThrow();
      });

      it('throws when pattern does not match', () => {
        expect(() => assertMatches('hello', /^x/)).toThrow('Expected hello to match /^x/');
      });
    });

    describe('assertHasProperty', () => {
      it('does not throw when property exists', () => {
        expect(() => assertHasProperty({ name: 'test' }, 'name')).not.toThrow();
        expect(() => assertHasProperty({ value: undefined }, 'value')).not.toThrow();
      });

      it('throws when property does not exist', () => {
        expect(() => assertHasProperty({}, 'name')).toThrow(
          'Expected object to have property "name"'
        );
      });

      it('throws for non-objects', () => {
        expect(() => assertHasProperty(null, 'name')).toThrow();
        expect(() => assertHasProperty('string', 'length')).toThrow(); // requires object type
        expect(() => assertHasProperty(42, 'toString')).toThrow();
      });
    });
  });

  describe('Invariants', () => {
    describe('invariant', () => {
      it('does not throw when condition is true', () => {
        expect(() => invariant(true)).not.toThrow();
        expect(() => invariant(1 === 1)).not.toThrow();
      });

      it('throws when condition is false', () => {
        expect(() => invariant(false)).toThrow('Invariant violation');
      });

      it('uses custom message', () => {
        expect(() => invariant(false, 'Data must be valid')).toThrow('Data must be valid');
      });
    });

    describe('precondition', () => {
      it('does not throw when condition is true', () => {
        expect(() => precondition(true)).not.toThrow();
      });

      it('throws when condition is false', () => {
        expect(() => precondition(false)).toThrow('Precondition failed');
      });

      it('uses custom message', () => {
        expect(() => precondition(false, 'Input must be positive')).toThrow(
          'Input must be positive'
        );
      });
    });

    describe('postcondition', () => {
      it('does not throw when condition is true', () => {
        expect(() => postcondition(true)).not.toThrow();
      });

      it('throws when condition is false', () => {
        expect(() => postcondition(false)).toThrow('Postcondition failed');
      });

      it('uses custom message', () => {
        expect(() => postcondition(false, 'Result must be non-null')).toThrow(
          'Result must be non-null'
        );
      });
    });
  });

  describe('Safe Assertions', () => {
    describe('check', () => {
      it('returns true for truthy values', () => {
        expect(check(true)).toBe(true);
        expect(check(1)).toBe(true);
        expect(check('string')).toBe(true);
        expect(check({})).toBe(true);
      });

      it('returns false for falsy values', () => {
        expect(check(false)).toBe(false);
        expect(check(0)).toBe(false);
        expect(check('')).toBe(false);
        expect(check(null)).toBe(false);
        expect(check(undefined)).toBe(false);
      });
    });

    describe('isDefined', () => {
      it('returns true for defined values', () => {
        expect(isDefined(0)).toBe(true);
        expect(isDefined('')).toBe(true);
        expect(isDefined(false)).toBe(true);
        expect(isDefined({})).toBe(true);
      });

      it('returns false for null and undefined', () => {
        expect(isDefined(null)).toBe(false);
        expect(isDefined(undefined)).toBe(false);
      });
    });

    describe('isNullish', () => {
      it('returns true for null and undefined', () => {
        expect(isNullish(null)).toBe(true);
        expect(isNullish(undefined)).toBe(true);
      });

      it('returns false for other values', () => {
        expect(isNullish(0)).toBe(false);
        expect(isNullish('')).toBe(false);
        expect(isNullish(false)).toBe(false);
        expect(isNullish({})).toBe(false);
      });
    });
  });

  describe('Utility Functions', () => {
    describe('isAssertionError', () => {
      it('returns true for assertion errors', () => {
        try {
          assert(false);
        } catch (e) {
          expect(isAssertionError(e)).toBe(true);
        }
      });

      it('returns false for regular errors', () => {
        expect(isAssertionError(new Error('test'))).toBe(false);
      });

      it('returns false for non-errors', () => {
        expect(isAssertionError('string')).toBe(false);
        expect(isAssertionError(null)).toBe(false);
        expect(isAssertionError({ code: 'ASSERTION_FAILED' })).toBe(false);
      });
    });

    describe('withAssertions', () => {
      it('wraps function with precondition', () => {
        const add = (a: number, b: number) => a + b;
        const safeAdd = withAssertions(add, {
          pre: (a: number, b: number) => {
            assertNumber(a);
            assertNumber(b);
          },
        });

        expect(safeAdd(1, 2)).toBe(3);
        // TypeScript types handle this, but at runtime:
        expect(() => safeAdd('1' as unknown as number, 2)).toThrow();
      });

      it('wraps function with postcondition', () => {
        const divide = (a: number, b: number) => a / b;
        const safeDivide = withAssertions(divide, {
          post: (result: number) => {
            assertFiniteNumber(result);
          },
        });

        expect(safeDivide(10, 2)).toBe(5);
        expect(() => safeDivide(1, 0)).toThrow('Expected finite number');
      });

      it('wraps function with both pre and post conditions', () => {
        const sqrt = (n: number) => Math.sqrt(n);
        const safeSqrt = withAssertions(sqrt, {
          pre: (n: number) => assertNonNegative(n),
          post: (result: number) => assertFiniteNumber(result),
        });

        expect(safeSqrt(4)).toBe(2);
        expect(() => safeSqrt(-1)).toThrow('Expected non-negative number');
      });
    });

    describe('createTypeAssertion', () => {
      it('creates custom type assertion from guard', () => {
        interface Point {
          x: number;
          y: number;
        }

        const isPoint = (v: unknown): v is Point =>
          typeof v === 'object' &&
          v !== null &&
          'x' in v &&
          'y' in v &&
          typeof (v as Point).x === 'number' &&
          typeof (v as Point).y === 'number';

        const assertPoint = createTypeAssertion(isPoint, 'Point');

        expect(() => assertPoint({ x: 1, y: 2 })).not.toThrow();
        expect(() => assertPoint({ x: 1 })).toThrow('Expected Point');
        expect(() => assertPoint(null)).toThrow('Expected Point');
      });

      it('uses custom message when provided', () => {
        const isEven = (v: unknown): v is number => typeof v === 'number' && v % 2 === 0;

        const assertEven = createTypeAssertion(isEven, 'even number');

        expect(() => assertEven(4)).not.toThrow();
        expect(() => assertEven(3, 'Must be even!')).toThrow('Must be even!');
      });
    });
  });

  describe('TypeScript Type Narrowing', () => {
    it('assert narrows types', () => {
      const value: string | null = 'hello';
      assert(value !== null);
      // After assertion, TypeScript knows value is string
      const _len: number = value.length;
      expect(_len).toBe(5);
    });

    it('assertDefined narrows types', () => {
      const value: string | undefined = 'hello';
      assertDefined(value);
      // After assertion, TypeScript knows value is string
      const _upper: string = value.toUpperCase();
      expect(_upper).toBe('HELLO');
    });

    it('assertString narrows types', () => {
      const value: unknown = 'hello';
      assertString(value);
      // After assertion, TypeScript knows value is string
      const _upper: string = value.toUpperCase();
      expect(_upper).toBe('HELLO');
    });

    it('assertArray narrows types', () => {
      const value: unknown = [1, 2, 3];
      assertArray(value);
      // After assertion, TypeScript knows value is unknown[]
      const _len: number = value.length;
      expect(_len).toBe(3);
    });
  });
});
