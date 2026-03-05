import { describe, it, expect } from 'vitest';
import {
  toString,
  toStringOrUndefined,
  toStringOr,
  toNumber,
  toNumberOrUndefined,
  toNumberOr,
  toInteger,
  toIntegerOrUndefined,
  toIntegerOr,
  toPositive,
  toNonNegative,
  toFinite,
  toBoolean,
  parseBooleanStrict,
  toBooleanOr,
  toArray,
  toStringArray,
  toNumberArray,
  toDate,
  toDateOrUndefined,
  toDateOr,
  toUnixTimestamp,
  toObject,
  toObjectOr,
  parseJson,
  parseJsonOr,
  toJson,
  toEnum,
  toEnumOr,
  toUrl,
  toRegExp,
  isNullish,
  isValidNumber,
  isValidDate,
  isPlainObject,
  isEmptyString,
  isEmptyArray,
  isEmptyObject,
} from './coerce';

describe('Coerce Utilities', () => {
  describe('String Coercion', () => {
    describe('toString', () => {
      it('returns empty string for null/undefined', () => {
        expect(toString(null)).toBe('');
        expect(toString(undefined)).toBe('');
      });

      it('returns string as-is', () => {
        expect(toString('hello')).toBe('hello');
        expect(toString('')).toBe('');
      });

      it('converts numbers', () => {
        expect(toString(42)).toBe('42');
        expect(toString(3.14)).toBe('3.14');
        expect(toString(-1)).toBe('-1');
      });

      it('converts booleans', () => {
        expect(toString(true)).toBe('true');
        expect(toString(false)).toBe('false');
      });

      it('converts bigint', () => {
        expect(toString(BigInt(123))).toBe('123');
      });

      it('converts symbols', () => {
        expect(toString(Symbol('test'))).toBe('test');
        expect(toString(Symbol())).toBe('');
      });

      it('converts arrays', () => {
        expect(toString([1, 2, 3])).toBe('1,2,3');
        expect(toString(['a', 'b'])).toBe('a,b');
      });

      it('converts dates', () => {
        const date = new Date('2024-01-15T12:00:00Z');
        expect(toString(date)).toBe('2024-01-15T12:00:00.000Z');
      });

      it('converts objects to JSON', () => {
        expect(toString({ a: 1 })).toBe('{"a":1}');
      });
    });

    describe('toStringOrUndefined', () => {
      it('returns undefined for null/undefined', () => {
        expect(toStringOrUndefined(null)).toBeUndefined();
        expect(toStringOrUndefined(undefined)).toBeUndefined();
      });

      it('returns string for valid values', () => {
        expect(toStringOrUndefined('hello')).toBe('hello');
        expect(toStringOrUndefined(42)).toBe('42');
      });
    });

    describe('toStringOr', () => {
      it('returns default for null/undefined/empty', () => {
        expect(toStringOr(null, 'default')).toBe('default');
        expect(toStringOr(undefined, 'default')).toBe('default');
        expect(toStringOr('', 'default')).toBe('default');
      });

      it('returns converted value otherwise', () => {
        expect(toStringOr('hello', 'default')).toBe('hello');
        expect(toStringOr(42, 'default')).toBe('42');
      });
    });
  });

  describe('Number Coercion', () => {
    describe('toNumber', () => {
      it('returns number as-is', () => {
        expect(toNumber(42)).toBe(42);
        expect(toNumber(3.14)).toBe(3.14);
        expect(toNumber(-1)).toBe(-1);
      });

      it('converts bigint', () => {
        expect(toNumber(BigInt(123))).toBe(123);
      });

      it('converts booleans', () => {
        expect(toNumber(true)).toBe(1);
        expect(toNumber(false)).toBe(0);
      });

      it('parses strings', () => {
        expect(toNumber('42')).toBe(42);
        expect(toNumber(' 3.14 ')).toBe(3.14);
        expect(toNumber('-1')).toBe(-1);
        expect(toNumber('1e5')).toBe(100000);
      });

      it('returns NaN for invalid strings', () => {
        expect(toNumber('hello')).toBeNaN();
        expect(toNumber('')).toBeNaN();
        expect(toNumber('   ')).toBeNaN();
      });

      it('converts dates to timestamp', () => {
        const date = new Date('2024-01-15T12:00:00Z');
        expect(toNumber(date)).toBe(date.getTime());
      });

      it('returns NaN for other types', () => {
        expect(toNumber(null)).toBeNaN();
        expect(toNumber(undefined)).toBeNaN();
        expect(toNumber({})).toBeNaN();
      });
    });

    describe('toNumberOrUndefined', () => {
      it('returns undefined for NaN', () => {
        expect(toNumberOrUndefined('hello')).toBeUndefined();
        expect(toNumberOrUndefined(null)).toBeUndefined();
      });

      it('returns number for valid values', () => {
        expect(toNumberOrUndefined(42)).toBe(42);
        expect(toNumberOrUndefined('3.14')).toBe(3.14);
      });
    });

    describe('toNumberOr', () => {
      it('returns default for NaN', () => {
        expect(toNumberOr('hello', 0)).toBe(0);
        expect(toNumberOr(null, -1)).toBe(-1);
      });

      it('returns number for valid values', () => {
        expect(toNumberOr(42, 0)).toBe(42);
      });
    });

    describe('toInteger', () => {
      it('truncates to integer', () => {
        expect(toInteger(3.7)).toBe(3);
        expect(toInteger(-3.7)).toBe(-3);
        expect(toInteger('4.9')).toBe(4);
      });

      it('returns NaN for invalid', () => {
        expect(toInteger('hello')).toBeNaN();
      });
    });

    describe('toIntegerOrUndefined', () => {
      it('returns undefined for NaN', () => {
        expect(toIntegerOrUndefined('hello')).toBeUndefined();
      });

      it('returns integer', () => {
        expect(toIntegerOrUndefined(3.7)).toBe(3);
      });
    });

    describe('toIntegerOr', () => {
      it('returns default for NaN', () => {
        expect(toIntegerOr('hello', 0)).toBe(0);
      });

      it('returns integer', () => {
        expect(toIntegerOr(3.7, 0)).toBe(3);
      });
    });

    describe('toPositive', () => {
      it('returns positive numbers', () => {
        expect(toPositive(5)).toBe(5);
        expect(toPositive('10')).toBe(10);
      });

      it('returns NaN for zero or negative', () => {
        expect(toPositive(0)).toBeNaN();
        expect(toPositive(-5)).toBeNaN();
      });
    });

    describe('toNonNegative', () => {
      it('returns non-negative numbers', () => {
        expect(toNonNegative(5)).toBe(5);
        expect(toNonNegative(0)).toBe(0);
      });

      it('returns NaN for negative', () => {
        expect(toNonNegative(-5)).toBeNaN();
      });
    });

    describe('toFinite', () => {
      it('returns finite numbers', () => {
        expect(toFinite(42)).toBe(42);
        expect(toFinite('3.14')).toBe(3.14);
      });

      it('returns NaN for Infinity', () => {
        expect(toFinite(Infinity)).toBeNaN();
        expect(toFinite(-Infinity)).toBeNaN();
      });
    });
  });

  describe('Boolean Coercion', () => {
    describe('toBoolean', () => {
      it('uses JavaScript truthy semantics', () => {
        expect(toBoolean(true)).toBe(true);
        expect(toBoolean(1)).toBe(true);
        expect(toBoolean('hello')).toBe(true);
        expect(toBoolean({})).toBe(true);

        expect(toBoolean(false)).toBe(false);
        expect(toBoolean(0)).toBe(false);
        expect(toBoolean('')).toBe(false);
        expect(toBoolean(null)).toBe(false);
        expect(toBoolean(undefined)).toBe(false);
      });
    });

    describe('parseBooleanStrict', () => {
      it('parses true values', () => {
        expect(parseBooleanStrict('true')).toBe(true);
        expect(parseBooleanStrict('TRUE')).toBe(true);
        expect(parseBooleanStrict('1')).toBe(true);
        expect(parseBooleanStrict('yes')).toBe(true);
        expect(parseBooleanStrict('on')).toBe(true);
        expect(parseBooleanStrict(1)).toBe(true);
        expect(parseBooleanStrict(true)).toBe(true);
      });

      it('parses false values', () => {
        expect(parseBooleanStrict('false')).toBe(false);
        expect(parseBooleanStrict('FALSE')).toBe(false);
        expect(parseBooleanStrict('0')).toBe(false);
        expect(parseBooleanStrict('no')).toBe(false);
        expect(parseBooleanStrict('off')).toBe(false);
        expect(parseBooleanStrict(0)).toBe(false);
        expect(parseBooleanStrict(false)).toBe(false);
      });

      it('returns undefined for invalid', () => {
        expect(parseBooleanStrict('maybe')).toBeUndefined();
        expect(parseBooleanStrict(2)).toBeUndefined();
        expect(parseBooleanStrict(null)).toBeUndefined();
      });
    });

    describe('toBooleanOr', () => {
      it('returns parsed value', () => {
        expect(toBooleanOr('true', false)).toBe(true);
        expect(toBooleanOr('false', true)).toBe(false);
      });

      it('returns default for invalid', () => {
        expect(toBooleanOr('maybe', true)).toBe(true);
        expect(toBooleanOr(null, false)).toBe(false);
      });
    });
  });

  describe('Array Coercion', () => {
    describe('toArray', () => {
      it('returns empty array for null/undefined', () => {
        expect(toArray(null)).toEqual([]);
        expect(toArray(undefined)).toEqual([]);
      });

      it('returns array as-is', () => {
        expect(toArray([1, 2, 3])).toEqual([1, 2, 3]);
      });

      it('wraps non-array in array', () => {
        expect(toArray(42)).toEqual([42]);
        expect(toArray('hello')).toEqual(['hello']);
      });
    });

    describe('toStringArray', () => {
      it('returns empty for null/undefined', () => {
        expect(toStringArray(null)).toEqual([]);
        expect(toStringArray(undefined)).toEqual([]);
      });

      it('converts array elements to strings', () => {
        expect(toStringArray([1, 2, 3])).toEqual(['1', '2', '3']);
      });

      it('splits string on delimiters', () => {
        expect(toStringArray('a,b,c')).toEqual(['a', 'b', 'c']);
        expect(toStringArray('a;b;c')).toEqual(['a', 'b', 'c']);
        expect(toStringArray('a|b|c')).toEqual(['a', 'b', 'c']);
        expect(toStringArray('a\nb\nc')).toEqual(['a', 'b', 'c']);
      });

      it('trims whitespace', () => {
        expect(toStringArray('a, b, c')).toEqual(['a', 'b', 'c']);
      });

      it('filters empty strings', () => {
        expect(toStringArray('a,,b')).toEqual(['a', 'b']);
      });
    });

    describe('toNumberArray', () => {
      it('returns empty for null/undefined', () => {
        expect(toNumberArray(null)).toEqual([]);
        expect(toNumberArray(undefined)).toEqual([]);
      });

      it('converts array elements to numbers', () => {
        expect(toNumberArray(['1', '2', '3'])).toEqual([1, 2, 3]);
      });

      it('filters invalid numbers', () => {
        expect(toNumberArray(['1', 'hello', '3'])).toEqual([1, 3]);
      });

      it('splits string', () => {
        expect(toNumberArray('1,2,3')).toEqual([1, 2, 3]);
      });
    });
  });

  describe('Date Coercion', () => {
    describe('toDate', () => {
      it('returns date as-is', () => {
        const date = new Date();
        expect(toDate(date)).toBe(date);
      });

      it('converts timestamp', () => {
        const timestamp = 1705320000000;
        const date = toDate(timestamp);
        expect(date.getTime()).toBe(timestamp);
      });

      it('parses date string', () => {
        const date = toDate('2024-01-15');
        expect(date.getFullYear()).toBe(2024);
      });

      it('returns Invalid Date for invalid input', () => {
        expect(toDate('not-a-date').getTime()).toBeNaN();
        expect(toDate('').getTime()).toBeNaN();
        expect(toDate(null).getTime()).toBeNaN();
      });
    });

    describe('toDateOrUndefined', () => {
      it('returns undefined for invalid', () => {
        expect(toDateOrUndefined('not-a-date')).toBeUndefined();
      });

      it('returns date for valid', () => {
        const date = toDateOrUndefined('2024-01-15');
        expect(date).toBeInstanceOf(Date);
      });
    });

    describe('toDateOr', () => {
      it('returns default for invalid', () => {
        const defaultDate = new Date('2020-01-01');
        expect(toDateOr('invalid', defaultDate)).toBe(defaultDate);
      });
    });

    describe('toUnixTimestamp', () => {
      it('converts to seconds', () => {
        const date = new Date('2024-01-15T12:00:00Z');
        expect(toUnixTimestamp(date)).toBe(Math.floor(date.getTime() / 1000));
      });

      it('returns NaN for invalid', () => {
        expect(toUnixTimestamp('invalid')).toBeNaN();
      });
    });
  });

  describe('Object Coercion', () => {
    describe('toObject', () => {
      it('returns null for null/undefined', () => {
        expect(toObject(null)).toBeNull();
        expect(toObject(undefined)).toBeNull();
      });

      it('returns object as-is', () => {
        const obj = { a: 1 };
        expect(toObject(obj)).toBe(obj);
      });

      it('returns null for arrays', () => {
        expect(toObject([1, 2, 3])).toBeNull();
      });

      it('parses JSON strings', () => {
        expect(toObject('{"a":1}')).toEqual({ a: 1 });
      });

      it('returns null for invalid JSON', () => {
        expect(toObject('not json')).toBeNull();
      });
    });

    describe('toObjectOr', () => {
      it('returns default for invalid', () => {
        expect(toObjectOr(null, { default: true })).toEqual({ default: true });
      });

      it('returns object for valid', () => {
        expect(toObjectOr({ a: 1 }, {})).toEqual({ a: 1 });
      });
    });
  });

  describe('JSON Coercion', () => {
    describe('parseJson', () => {
      it('parses valid JSON', () => {
        expect(parseJson('{"a":1}')).toEqual({ a: 1 });
        expect(parseJson('[1,2,3]')).toEqual([1, 2, 3]);
        expect(parseJson('"hello"')).toBe('hello');
      });

      it('returns undefined for invalid JSON', () => {
        expect(parseJson('not json')).toBeUndefined();
      });

      it('returns undefined for null/undefined', () => {
        expect(parseJson(null)).toBeUndefined();
        expect(parseJson(undefined)).toBeUndefined();
      });

      it('returns object as-is', () => {
        const obj = { a: 1 };
        expect(parseJson(obj)).toBe(obj);
      });
    });

    describe('parseJsonOr', () => {
      it('returns default for invalid', () => {
        expect(parseJsonOr('invalid', { default: true })).toEqual({ default: true });
      });
    });

    describe('toJson', () => {
      it('stringifies objects', () => {
        expect(toJson({ a: 1 })).toBe('{"a":1}');
      });

      it('pretty prints when requested', () => {
        const result = toJson({ a: 1 }, true);
        expect(result).toContain('\n');
      });

      it('returns undefined for circular references', () => {
        const obj: Record<string, unknown> = {};
        obj.self = obj;
        expect(toJson(obj)).toBeUndefined();
      });
    });
  });

  describe('Specialized Coercion', () => {
    describe('toEnum', () => {
      const validValues = ['a', 'b', 'c'] as const;

      it('returns value if valid', () => {
        expect(toEnum('a', validValues)).toBe('a');
        expect(toEnum('b', validValues)).toBe('b');
      });

      it('returns undefined if invalid', () => {
        expect(toEnum('d', validValues)).toBeUndefined();
        expect(toEnum(null, validValues)).toBeUndefined();
      });
    });

    describe('toEnumOr', () => {
      const validValues = ['x', 'y', 'z'] as const;

      it('returns value if valid', () => {
        expect(toEnumOr('x', validValues, 'z')).toBe('x');
      });

      it('returns default if invalid', () => {
        expect(toEnumOr('a', validValues, 'z')).toBe('z');
      });
    });

    describe('toUrl', () => {
      it('returns URL as-is', () => {
        const url = new URL('https://example.com');
        expect(toUrl(url)).toBe(url);
      });

      it('parses valid URL string', () => {
        const url = toUrl('https://example.com/path');
        expect(url?.hostname).toBe('example.com');
      });

      it('returns undefined for invalid URL', () => {
        expect(toUrl('not a url')).toBeUndefined();
      });
    });

    describe('toRegExp', () => {
      it('returns RegExp as-is', () => {
        const regex = /test/;
        expect(toRegExp(regex)).toBe(regex);
      });

      it('creates RegExp from string', () => {
        const regex = toRegExp('^test$', 'i');
        expect(regex?.source).toBe('^test$');
        expect(regex?.flags).toBe('i');
      });

      it('returns undefined for invalid regex', () => {
        expect(toRegExp('[invalid')).toBeUndefined();
      });
    });
  });

  describe('Type Checking', () => {
    describe('isNullish', () => {
      it('returns true for null/undefined', () => {
        expect(isNullish(null)).toBe(true);
        expect(isNullish(undefined)).toBe(true);
      });

      it('returns false for other values', () => {
        expect(isNullish(0)).toBe(false);
        expect(isNullish('')).toBe(false);
        expect(isNullish(false)).toBe(false);
      });
    });

    describe('isValidNumber', () => {
      it('returns true for finite numbers', () => {
        expect(isValidNumber(42)).toBe(true);
        expect(isValidNumber(0)).toBe(true);
        expect(isValidNumber(-3.14)).toBe(true);
      });

      it('returns false for NaN/Infinity', () => {
        expect(isValidNumber(NaN)).toBe(false);
        expect(isValidNumber(Infinity)).toBe(false);
        expect(isValidNumber(-Infinity)).toBe(false);
      });

      it('returns false for non-numbers', () => {
        expect(isValidNumber('42')).toBe(false);
        expect(isValidNumber(null)).toBe(false);
      });
    });

    describe('isValidDate', () => {
      it('returns true for valid dates', () => {
        expect(isValidDate(new Date())).toBe(true);
        expect(isValidDate(new Date('2024-01-15'))).toBe(true);
      });

      it('returns false for invalid dates', () => {
        expect(isValidDate(new Date('invalid'))).toBe(false);
        expect(isValidDate(new Date(NaN))).toBe(false);
      });

      it('returns false for non-dates', () => {
        expect(isValidDate('2024-01-15')).toBe(false);
        expect(isValidDate(1705320000000)).toBe(false);
      });
    });

    describe('isPlainObject', () => {
      it('returns true for plain objects', () => {
        expect(isPlainObject({})).toBe(true);
        expect(isPlainObject({ a: 1 })).toBe(true);
        expect(isPlainObject(Object.create(null))).toBe(true);
      });

      it('returns false for non-plain objects', () => {
        expect(isPlainObject([])).toBe(false);
        expect(isPlainObject(new Date())).toBe(false);
        expect(isPlainObject(null)).toBe(false);
        expect(isPlainObject('string')).toBe(false);
      });
    });

    describe('isEmptyString', () => {
      it('returns true for empty/whitespace strings', () => {
        expect(isEmptyString('')).toBe(true);
        expect(isEmptyString('   ')).toBe(true);
        expect(isEmptyString('\n\t')).toBe(true);
      });

      it('returns false for non-empty strings', () => {
        expect(isEmptyString('hello')).toBe(false);
        expect(isEmptyString(' a ')).toBe(false);
      });

      it('returns false for non-strings', () => {
        expect(isEmptyString(null)).toBe(false);
        expect(isEmptyString(0)).toBe(false);
      });
    });

    describe('isEmptyArray', () => {
      it('returns true for empty arrays', () => {
        expect(isEmptyArray([])).toBe(true);
      });

      it('returns false for non-empty arrays', () => {
        expect(isEmptyArray([1])).toBe(false);
        expect(isEmptyArray([undefined])).toBe(false);
      });

      it('returns false for non-arrays', () => {
        expect(isEmptyArray(null)).toBe(false);
        expect(isEmptyArray({})).toBe(false);
      });
    });

    describe('isEmptyObject', () => {
      it('returns true for empty objects', () => {
        expect(isEmptyObject({})).toBe(true);
      });

      it('returns false for non-empty objects', () => {
        expect(isEmptyObject({ a: 1 })).toBe(false);
      });

      it('returns false for non-plain objects', () => {
        expect(isEmptyObject([])).toBe(false);
        expect(isEmptyObject(null)).toBe(false);
      });
    });
  });
});
