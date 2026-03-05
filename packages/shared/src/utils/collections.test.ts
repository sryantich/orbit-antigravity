import { describe, it, expect } from 'vitest';
import {
  pick,
  omit,
  clone,
  deepClone,
  isEmptyObject,
  get,
  set,
  merge,
  mapValues,
  filterObject,
  chunk,
  unique,
  uniqueBy,
  groupBy,
  partition,
  first,
  last,
  range,
  flatten,
  flattenDeep,
  zip,
  sortBy,
  countBy,
  sum,
  sumBy,
  average,
  min,
  max,
  shuffle,
  take,
  takeLast,
  compact,
} from './collections';

describe('Object Utilities', () => {
  describe('pick', () => {
    it('picks specified keys', () => {
      const obj = { a: 1, b: 2, c: 3 };
      expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
    });

    it('ignores non-existent keys', () => {
      const obj = { a: 1, b: 2 };
      expect(pick(obj, ['a', 'c' as keyof typeof obj])).toEqual({ a: 1 });
    });
  });

  describe('omit', () => {
    it('omits specified keys', () => {
      const obj = { a: 1, b: 2, c: 3 };
      expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
    });
  });

  describe('clone', () => {
    it('creates a shallow clone', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = clone(obj);
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).toBe(obj.b); // shallow clone
    });
  });

  describe('deepClone', () => {
    it('creates a deep clone', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = deepClone(obj);
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b); // deep clone
    });
  });

  describe('isEmptyObject', () => {
    it('returns true for empty objects', () => {
      expect(isEmptyObject({})).toBe(true);
    });

    it('returns false for non-empty objects', () => {
      expect(isEmptyObject({ a: 1 })).toBe(false);
    });
  });

  describe('get', () => {
    it('gets nested values with dot notation', () => {
      const obj = { a: { b: { c: 42 } } };
      expect(get(obj, 'a.b.c')).toBe(42);
    });

    it('returns undefined for non-existent paths', () => {
      const obj = { a: 1 };
      expect(get(obj, 'b.c')).toBeUndefined();
    });

    it('returns default value for non-existent paths', () => {
      const obj = { a: 1 };
      expect(get(obj, 'b.c', 'default')).toBe('default');
    });
  });

  describe('set', () => {
    it('sets nested values with dot notation', () => {
      const obj = { a: { b: 1 } };
      const result = set(obj, 'a.b', 2);
      expect(result.a.b).toBe(2);
      expect(obj.a.b).toBe(1); // immutable
    });

    it('creates nested structure if needed', () => {
      const obj = {};
      const result = set(obj, 'a.b.c', 42);
      expect(get(result, 'a.b.c')).toBe(42);
    });
  });

  describe('merge', () => {
    it('merges multiple objects', () => {
      const result = merge({ a: 1 }, { b: 2 }, { c: 3 });
      expect(result).toEqual({ a: 1, b: 2, c: 3 });
    });

    it('later objects override earlier ones', () => {
      const result = merge({ a: 1 }, { a: 2 });
      expect(result).toEqual({ a: 2 });
    });
  });

  describe('mapValues', () => {
    it('maps over object values', () => {
      const obj = { a: 1, b: 2 };
      const result = mapValues(obj, (v) => v * 2);
      expect(result).toEqual({ a: 2, b: 4 });
    });
  });

  describe('filterObject', () => {
    it('filters object by predicate', () => {
      const obj = { a: 1, b: 2, c: 3 };
      const result = filterObject(obj, (v) => v > 1);
      expect(result).toEqual({ b: 2, c: 3 });
    });
  });
});

describe('Array Utilities', () => {
  describe('chunk', () => {
    it('splits array into chunks', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    });

    it('returns empty array for size <= 0', () => {
      expect(chunk([1, 2, 3], 0)).toEqual([]);
    });
  });

  describe('unique', () => {
    it('removes duplicates', () => {
      expect(unique([1, 2, 2, 3, 3, 3])).toEqual([1, 2, 3]);
    });
  });

  describe('uniqueBy', () => {
    it('removes duplicates by key', () => {
      const items = [
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
        { id: 1, name: 'c' },
      ];
      expect(uniqueBy(items, 'id')).toEqual([
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ]);
    });
  });

  describe('groupBy', () => {
    it('groups items by key', () => {
      const items = [
        { type: 'a', value: 1 },
        { type: 'b', value: 2 },
        { type: 'a', value: 3 },
      ];
      expect(groupBy(items, 'type')).toEqual({
        a: [
          { type: 'a', value: 1 },
          { type: 'a', value: 3 },
        ],
        b: [{ type: 'b', value: 2 }],
      });
    });
  });

  describe('partition', () => {
    it('partitions array by predicate', () => {
      const [even, odd] = partition([1, 2, 3, 4, 5], (n) => n % 2 === 0);
      expect(even).toEqual([2, 4]);
      expect(odd).toEqual([1, 3, 5]);
    });
  });

  describe('first', () => {
    it('returns first element', () => {
      expect(first([1, 2, 3])).toBe(1);
    });

    it('returns undefined for empty array', () => {
      expect(first([])).toBeUndefined();
    });
  });

  describe('last', () => {
    it('returns last element', () => {
      expect(last([1, 2, 3])).toBe(3);
    });

    it('returns undefined for empty array', () => {
      expect(last([])).toBeUndefined();
    });
  });

  describe('range', () => {
    it('creates range with default step', () => {
      expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
    });

    it('creates range with custom step', () => {
      expect(range(0, 10, 2)).toEqual([0, 2, 4, 6, 8]);
    });

    it('creates descending range with negative step', () => {
      expect(range(5, 0, -1)).toEqual([5, 4, 3, 2, 1]);
    });
  });

  describe('flatten', () => {
    it('flattens one level deep', () => {
      expect(flatten([[1, 2], [3], [4, 5]])).toEqual([1, 2, 3, 4, 5]);
    });

    it('does not flatten deeply', () => {
      expect(flatten([[[1]], [2]])).toEqual([[1], 2]);
    });
  });

  describe('flattenDeep', () => {
    it('flattens deeply nested arrays', () => {
      expect(flattenDeep([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);
    });
  });

  describe('zip', () => {
    it('zips two arrays', () => {
      expect(zip([1, 2, 3], ['a', 'b', 'c'])).toEqual([
        [1, 'a'],
        [2, 'b'],
        [3, 'c'],
      ]);
    });

    it('stops at shorter array', () => {
      expect(zip([1, 2], ['a'])).toEqual([[1, 'a']]);
    });
  });

  describe('sortBy', () => {
    it('sorts by key ascending', () => {
      const items = [{ v: 3 }, { v: 1 }, { v: 2 }];
      expect(sortBy(items, 'v')).toEqual([{ v: 1 }, { v: 2 }, { v: 3 }]);
    });

    it('sorts by key descending', () => {
      const items = [{ v: 1 }, { v: 3 }, { v: 2 }];
      expect(sortBy(items, 'v', 'desc')).toEqual([{ v: 3 }, { v: 2 }, { v: 1 }]);
    });
  });

  describe('countBy', () => {
    it('counts occurrences by key', () => {
      const items = [{ type: 'a' }, { type: 'b' }, { type: 'a' }];
      expect(countBy(items, 'type')).toEqual({ a: 2, b: 1 });
    });
  });

  describe('sum', () => {
    it('sums numbers', () => {
      expect(sum([1, 2, 3, 4])).toBe(10);
    });

    it('returns 0 for empty array', () => {
      expect(sum([])).toBe(0);
    });
  });

  describe('sumBy', () => {
    it('sums by key', () => {
      const items = [{ v: 1 }, { v: 2 }, { v: 3 }];
      expect(sumBy(items, 'v')).toBe(6);
    });
  });

  describe('average', () => {
    it('calculates average', () => {
      expect(average([2, 4, 6])).toBe(4);
    });

    it('returns 0 for empty array', () => {
      expect(average([])).toBe(0);
    });
  });

  describe('min', () => {
    it('finds minimum', () => {
      expect(min([3, 1, 4, 1, 5])).toBe(1);
    });

    it('returns undefined for empty array', () => {
      expect(min([])).toBeUndefined();
    });
  });

  describe('max', () => {
    it('finds maximum', () => {
      expect(max([3, 1, 4, 1, 5])).toBe(5);
    });

    it('returns undefined for empty array', () => {
      expect(max([])).toBeUndefined();
    });
  });

  describe('shuffle', () => {
    it('returns array with same elements', () => {
      const arr = [1, 2, 3, 4, 5];
      const shuffled = shuffle(arr);
      expect(shuffled.sort()).toEqual(arr.sort());
    });

    it('does not modify original array', () => {
      const arr = [1, 2, 3];
      shuffle(arr);
      expect(arr).toEqual([1, 2, 3]);
    });
  });

  describe('take', () => {
    it('takes first n elements', () => {
      expect(take([1, 2, 3, 4, 5], 3)).toEqual([1, 2, 3]);
    });
  });

  describe('takeLast', () => {
    it('takes last n elements', () => {
      expect(takeLast([1, 2, 3, 4, 5], 3)).toEqual([3, 4, 5]);
    });
  });

  describe('compact', () => {
    it('removes falsy values', () => {
      expect(compact([0, 1, false, 2, '', 3, null, undefined])).toEqual([1, 2, 3]);
    });
  });
});
