import { describe, it, expect } from 'vitest';
import {
  some,
  none,
  isSome,
  isNone,
  fromNullable,
  unwrapOption,
  unwrapOptionOr,
  unwrapOptionOrElse,
  mapOption,
  andThenOption,
  orOption,
  orElseOption,
  filterOption,
  toNullable,
  toUndefined,
  zipOption,
  allOptions,
  matchOption,
  contains,
  ifSome,
  ifNone,
  type Option,
} from './option';

describe('Option type', () => {
  describe('some', () => {
    it('creates a Some option with a value', () => {
      const option = some(42);
      expect(option.some).toBe(true);
      expect(option.value).toBe(42);
    });

    it('works with different types', () => {
      expect(some('string').value).toBe('string');
      expect(some({ a: 1 }).value).toEqual({ a: 1 });
      expect(some([1, 2, 3]).value).toEqual([1, 2, 3]);
      expect(some(0).value).toBe(0);
      expect(some(false).value).toBe(false);
    });
  });

  describe('none', () => {
    it('creates a None option', () => {
      const option = none();
      expect(option.some).toBe(false);
    });

    it('returns the same singleton instance', () => {
      expect(none()).toBe(none());
    });
  });

  describe('isSome', () => {
    it('returns true for Some option', () => {
      expect(isSome(some(42))).toBe(true);
    });

    it('returns false for None option', () => {
      expect(isSome(none())).toBe(false);
    });
  });

  describe('isNone', () => {
    it('returns true for None option', () => {
      expect(isNone(none())).toBe(true);
    });

    it('returns false for Some option', () => {
      expect(isNone(some(42))).toBe(false);
    });
  });

  describe('fromNullable', () => {
    it('returns Some for non-null value', () => {
      const option = fromNullable(42);
      expect(isSome(option) && option.value).toBe(42);
    });

    it('returns None for null', () => {
      const option = fromNullable(null);
      expect(isNone(option)).toBe(true);
    });

    it('returns None for undefined', () => {
      const option = fromNullable(undefined);
      expect(isNone(option)).toBe(true);
    });

    it('returns Some for falsy non-null values', () => {
      expect(isSome(fromNullable(0))).toBe(true);
      expect(isSome(fromNullable(''))).toBe(true);
      expect(isSome(fromNullable(false))).toBe(true);
    });
  });

  describe('unwrapOption', () => {
    it('returns value for Some option', () => {
      expect(unwrapOption(some(42))).toBe(42);
    });

    it('throws for None option', () => {
      expect(() => unwrapOption(none())).toThrow('Called unwrap on None');
    });

    it('throws with custom message for None option', () => {
      expect(() => unwrapOption(none(), 'Custom error')).toThrow('Custom error');
    });
  });

  describe('unwrapOptionOr', () => {
    it('returns value for Some option', () => {
      expect(unwrapOptionOr(some(42), 0)).toBe(42);
    });

    it('returns default for None option', () => {
      expect(unwrapOptionOr(none(), 0)).toBe(0);
    });
  });

  describe('unwrapOptionOrElse', () => {
    it('returns value for Some option', () => {
      expect(unwrapOptionOrElse(some(42), () => 0)).toBe(42);
    });

    it('returns computed default for None option', () => {
      expect(unwrapOptionOrElse(none(), () => 100)).toBe(100);
    });

    it('does not call function for Some option', () => {
      let called = false;
      unwrapOptionOrElse(some(42), () => {
        called = true;
        return 0;
      });
      expect(called).toBe(false);
    });
  });

  describe('mapOption', () => {
    it('transforms Some value', () => {
      const option = mapOption(some(2), (x) => x * 2);
      expect(isSome(option) && option.value).toBe(4);
    });

    it('passes through None unchanged', () => {
      const option = mapOption(none() as Option<number>, (x) => x * 2);
      expect(isNone(option)).toBe(true);
    });

    it('can change type', () => {
      const option = mapOption(some(42), (x) => x.toString());
      expect(isSome(option) && option.value).toBe('42');
    });
  });

  describe('andThenOption', () => {
    it('chains successful options', () => {
      const option = andThenOption(some(2), (x) => some(x * 2));
      expect(isSome(option) && option.value).toBe(4);
    });

    it('short-circuits on None', () => {
      const option = andThenOption(none() as Option<number>, (x) => some(x * 2));
      expect(isNone(option)).toBe(true);
    });

    it('propagates None from chained function', () => {
      const option = andThenOption(some(2), () => none());
      expect(isNone(option)).toBe(true);
    });
  });

  describe('orOption', () => {
    it('returns first option if Some', () => {
      const option = orOption(some(42), some(0));
      expect(isSome(option) && option.value).toBe(42);
    });

    it('returns alternative if first is None', () => {
      const option = orOption(none(), some(0));
      expect(isSome(option) && option.value).toBe(0);
    });

    it('returns None if both are None', () => {
      const option = orOption(none(), none());
      expect(isNone(option)).toBe(true);
    });
  });

  describe('orElseOption', () => {
    it('returns first option if Some', () => {
      const option = orElseOption(some(42), () => some(0));
      expect(isSome(option) && option.value).toBe(42);
    });

    it('returns computed alternative if first is None', () => {
      const option = orElseOption(none(), () => some(0));
      expect(isSome(option) && option.value).toBe(0);
    });

    it('does not call function for Some option', () => {
      let called = false;
      orElseOption(some(42), () => {
        called = true;
        return some(0);
      });
      expect(called).toBe(false);
    });
  });

  describe('filterOption', () => {
    it('keeps Some if predicate matches', () => {
      const option = filterOption(some(42), (x) => x > 10);
      expect(isSome(option) && option.value).toBe(42);
    });

    it('returns None if predicate does not match', () => {
      const option = filterOption(some(5), (x) => x > 10);
      expect(isNone(option)).toBe(true);
    });

    it('returns None for None input', () => {
      const option = filterOption(none() as Option<number>, (x) => x > 10);
      expect(isNone(option)).toBe(true);
    });
  });

  describe('toNullable', () => {
    it('returns value for Some option', () => {
      expect(toNullable(some(42))).toBe(42);
    });

    it('returns null for None option', () => {
      expect(toNullable(none())).toBe(null);
    });
  });

  describe('toUndefined', () => {
    it('returns value for Some option', () => {
      expect(toUndefined(some(42))).toBe(42);
    });

    it('returns undefined for None option', () => {
      expect(toUndefined(none())).toBe(undefined);
    });
  });

  describe('zipOption', () => {
    it('combines two Some options', () => {
      const option = zipOption(some(1), some('a'));
      expect(isSome(option) && option.value).toEqual([1, 'a']);
    });

    it('returns None if first is None', () => {
      const option = zipOption(none(), some('a'));
      expect(isNone(option)).toBe(true);
    });

    it('returns None if second is None', () => {
      const option = zipOption(some(1), none());
      expect(isNone(option)).toBe(true);
    });

    it('returns None if both are None', () => {
      const option = zipOption(none(), none());
      expect(isNone(option)).toBe(true);
    });
  });

  describe('allOptions', () => {
    it('combines successful options', () => {
      const options = [some(1), some(2), some(3)];
      const combined = allOptions(options);
      expect(isSome(combined) && combined.value).toEqual([1, 2, 3]);
    });

    it('returns None if any is None', () => {
      const options = [some(1), none(), some(3)];
      const combined = allOptions(options);
      expect(isNone(combined)).toBe(true);
    });

    it('handles empty array', () => {
      const combined = allOptions([]);
      expect(isSome(combined) && combined.value).toEqual([]);
    });
  });

  describe('matchOption', () => {
    it('calls some handler for Some option', () => {
      const result = matchOption(some(42), {
        some: (v) => `value: ${v}`,
        none: () => 'no value',
      });
      expect(result).toBe('value: 42');
    });

    it('calls none handler for None option', () => {
      const result = matchOption(none(), {
        some: (v) => `value: ${v}`,
        none: () => 'no value',
      });
      expect(result).toBe('no value');
    });
  });

  describe('contains', () => {
    it('returns true when option contains the value', () => {
      expect(contains(some(42), 42)).toBe(true);
    });

    it('returns false when option contains different value', () => {
      expect(contains(some(42), 0)).toBe(false);
    });

    it('returns false for None', () => {
      expect(contains(none(), 42)).toBe(false);
    });

    it('uses strict equality', () => {
      const obj = { a: 1 };
      expect(contains(some(obj), obj)).toBe(true);
      expect(contains(some({ a: 1 }), { a: 1 })).toBe(false);
    });
  });

  describe('ifSome', () => {
    it('executes function for Some option', () => {
      let value = 0;
      ifSome(some(42), (v) => {
        value = v;
      });
      expect(value).toBe(42);
    });

    it('does not execute function for None option', () => {
      let called = false;
      ifSome(none(), () => {
        called = true;
      });
      expect(called).toBe(false);
    });
  });

  describe('ifNone', () => {
    it('executes function for None option', () => {
      let called = false;
      ifNone(none(), () => {
        called = true;
      });
      expect(called).toBe(true);
    });

    it('does not execute function for Some option', () => {
      let called = false;
      ifNone(some(42), () => {
        called = true;
      });
      expect(called).toBe(false);
    });
  });
});
