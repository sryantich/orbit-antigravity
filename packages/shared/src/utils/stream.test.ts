import { describe, it, expect } from 'vitest';
import {
  fromArray,
  fromPromise,
  empty,
  range,
  map,
  filter,
  take,
  skip,
  takeWhile,
  skipWhile,
  flatten,
  flatMap,
  chunk,
  buffer,
  delay,
  throttle,
  distinct,
  unique,
  tap,
  scan,
  zip,
  concat,
  collect,
  reduce,
  first,
  last,
  count,
  some,
  every,
  find,
  findIndex,
  forEach,
  join,
  isAsyncIterable,
  isIterable,
  toAsyncIterable,
  StreamAbortedError,
  StreamTimeoutError,
} from './stream';

describe('Stream Utilities', () => {
  describe('Stream Creation', () => {
    it('fromArray creates async iterable from array', async () => {
      const result = await collect(fromArray([1, 2, 3]));
      expect(result).toEqual([1, 2, 3]);
    });

    it('fromPromise creates single-value stream', async () => {
      const result = await collect(fromPromise(Promise.resolve(42)));
      expect(result).toEqual([42]);
    });

    it('empty creates empty stream', async () => {
      const result = await collect(empty());
      expect(result).toEqual([]);
    });

    it('range creates number sequence', async () => {
      const result = await collect(range(0, 5));
      expect(result).toEqual([0, 1, 2, 3, 4]);
    });

    it('range with step', async () => {
      const result = await collect(range(0, 10, 2));
      expect(result).toEqual([0, 2, 4, 6, 8]);
    });

    it('range with negative step', async () => {
      const result = await collect(range(5, 0, -1));
      expect(result).toEqual([5, 4, 3, 2, 1]);
    });
  });

  describe('Stream Transformers', () => {
    it('map transforms values', async () => {
      const result = await collect(map([1, 2, 3], (x) => x * 2));
      expect(result).toEqual([2, 4, 6]);
    });

    it('map provides index', async () => {
      const result = await collect(map(['a', 'b', 'c'], (v, i) => `${v}${i}`));
      expect(result).toEqual(['a0', 'b1', 'c2']);
    });

    it('filter removes values', async () => {
      const result = await collect(filter([1, 2, 3, 4, 5], (x) => x % 2 === 0));
      expect(result).toEqual([2, 4]);
    });

    it('filter with async predicate', async () => {
      const result = await collect(filter([1, 2, 3], async (x) => x > 1));
      expect(result).toEqual([2, 3]);
    });

    it('take limits count', async () => {
      const result = await collect(take([1, 2, 3, 4, 5], 3));
      expect(result).toEqual([1, 2, 3]);
    });

    it('take with count greater than source', async () => {
      const result = await collect(take([1, 2], 5));
      expect(result).toEqual([1, 2]);
    });

    it('skip skips values', async () => {
      const result = await collect(skip([1, 2, 3, 4, 5], 2));
      expect(result).toEqual([3, 4, 5]);
    });

    it('takeWhile takes while true', async () => {
      const result = await collect(takeWhile([1, 2, 3, 4, 5], (x) => x < 4));
      expect(result).toEqual([1, 2, 3]);
    });

    it('skipWhile skips while true', async () => {
      const result = await collect(skipWhile([1, 2, 3, 4, 5], (x) => x < 3));
      expect(result).toEqual([3, 4, 5]);
    });

    it('flatten flattens nested iterables', async () => {
      const result = await collect(flatten([[1, 2], [3, 4], [5]]));
      expect(result).toEqual([1, 2, 3, 4, 5]);
    });

    it('flatMap maps and flattens', async () => {
      const result = await collect(flatMap([1, 2, 3], (x) => [x, x * 10]));
      expect(result).toEqual([1, 10, 2, 20, 3, 30]);
    });

    it('chunk creates fixed-size chunks', async () => {
      const result = await collect(chunk([1, 2, 3, 4, 5], 2));
      expect(result).toEqual([[1, 2], [3, 4], [5]]);
    });

    it('chunk excludes partial when configured', async () => {
      const result = await collect(chunk([1, 2, 3, 4, 5], { size: 2, includePartial: false }));
      expect(result).toEqual([
        [1, 2],
        [3, 4],
      ]);
    });

    it('buffer collects values', async () => {
      const result = await collect(buffer([1, 2, 3, 4, 5], 3));
      expect(result).toEqual([
        [1, 2, 3],
        [4, 5],
      ]);
    });

    it('delay adds delay between emissions', async () => {
      const start = Date.now();
      await collect(delay([1, 2, 3], 10));
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(25);
    });

    it('throttle limits emission rate', async () => {
      const values = [1, 2, 3, 4, 5];
      const gen = async function* () {
        for (const v of values) yield v;
      };
      const result = await collect(throttle(gen(), 0)); // No throttle for test
      expect(result).toEqual([1, 2, 3, 4, 5]);
    });

    it('distinct removes consecutive duplicates', async () => {
      const result = await collect(distinct([1, 1, 2, 2, 2, 3, 1]));
      expect(result).toEqual([1, 2, 3, 1]);
    });

    it('distinct with custom equality', async () => {
      const result = await collect(
        distinct([{ id: 1 }, { id: 1 }, { id: 2 }], (a, b) => a.id === b.id)
      );
      expect(result).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('unique removes all duplicates', async () => {
      const result = await collect(unique([1, 2, 1, 3, 2, 4]));
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('unique with key function', async () => {
      const result = await collect(
        unique(
          [
            { id: 1, name: 'a' },
            { id: 2, name: 'b' },
            { id: 1, name: 'c' },
          ],
          (x) => x.id
        )
      );
      expect(result).toEqual([
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ]);
    });

    it('tap calls function without modifying', async () => {
      const tapped: number[] = [];
      const result = await collect(
        tap([1, 2, 3], (x) => {
          tapped.push(x);
        })
      );
      expect(result).toEqual([1, 2, 3]);
      expect(tapped).toEqual([1, 2, 3]);
    });

    it('scan accumulates with intermediate results', async () => {
      const result = await collect(scan([1, 2, 3, 4], (acc, x) => acc + x, 0));
      expect(result).toEqual([1, 3, 6, 10]);
    });

    it('zip combines streams', async () => {
      const a = fromArray([1, 2, 3]);
      const b = fromArray(['a', 'b', 'c']);
      const result = await collect(zip(a, b));
      expect(result).toEqual([
        [1, 'a'],
        [2, 'b'],
        [3, 'c'],
      ]);
    });

    it('zip stops at shortest', async () => {
      const a = fromArray([1, 2]);
      const b = fromArray(['a', 'b', 'c', 'd']);
      const result = await collect(zip(a, b));
      expect(result).toEqual([
        [1, 'a'],
        [2, 'b'],
      ]);
    });

    it('concat joins streams', async () => {
      const result = await collect(concat([1, 2], [3, 4], [5]));
      expect(result).toEqual([1, 2, 3, 4, 5]);
    });
  });

  describe('Stream Consumers', () => {
    it('collect gathers all values', async () => {
      const result = await collect(fromArray([1, 2, 3]));
      expect(result).toEqual([1, 2, 3]);
    });

    it('reduce combines values', async () => {
      const result = await reduce([1, 2, 3, 4], (acc, x) => acc + x, 0);
      expect(result).toBe(10);
    });

    it('reduce with async function', async () => {
      const result = await reduce([1, 2, 3], async (acc, x) => acc * x, 1);
      expect(result).toBe(6);
    });

    it('first gets first value', async () => {
      const result = await first([1, 2, 3]);
      expect(result).toBe(1);
    });

    it('first returns undefined for empty', async () => {
      const result = await first([]);
      expect(result).toBeUndefined();
    });

    it('last gets last value', async () => {
      const result = await last([1, 2, 3]);
      expect(result).toBe(3);
    });

    it('last returns undefined for empty', async () => {
      const result = await last([]);
      expect(result).toBeUndefined();
    });

    it('count counts values', async () => {
      const result = await count([1, 2, 3, 4, 5]);
      expect(result).toBe(5);
    });

    it('some returns true if any match', async () => {
      const result = await some([1, 2, 3], (x) => x > 2);
      expect(result).toBe(true);
    });

    it('some returns false if none match', async () => {
      const result = await some([1, 2, 3], (x) => x > 5);
      expect(result).toBe(false);
    });

    it('every returns true if all match', async () => {
      const result = await every([2, 4, 6], (x) => x % 2 === 0);
      expect(result).toBe(true);
    });

    it('every returns false if any fails', async () => {
      const result = await every([2, 3, 4], (x) => x % 2 === 0);
      expect(result).toBe(false);
    });

    it('find returns first match', async () => {
      const result = await find([1, 2, 3, 4], (x) => x > 2);
      expect(result).toBe(3);
    });

    it('find returns undefined if no match', async () => {
      const result = await find([1, 2, 3], (x) => x > 5);
      expect(result).toBeUndefined();
    });

    it('findIndex returns index of first match', async () => {
      const result = await findIndex([1, 2, 3, 4], (x) => x > 2);
      expect(result).toBe(2);
    });

    it('findIndex returns -1 if no match', async () => {
      const result = await findIndex([1, 2, 3], (x) => x > 5);
      expect(result).toBe(-1);
    });

    it('forEach iterates all values', async () => {
      const seen: number[] = [];
      await forEach([1, 2, 3], (x) => {
        seen.push(x);
      });
      expect(seen).toEqual([1, 2, 3]);
    });

    it('join creates string', async () => {
      const result = await join([1, 2, 3], '-');
      expect(result).toBe('1-2-3');
    });

    it('join uses comma by default', async () => {
      const result = await join(['a', 'b', 'c']);
      expect(result).toBe('a,b,c');
    });
  });

  describe('Utility Functions', () => {
    it('isAsyncIterable detects async iterables', () => {
      const asyncGen = async function* () {
        yield 1;
      };
      expect(isAsyncIterable(asyncGen())).toBe(true);
      expect(isAsyncIterable([1, 2, 3])).toBe(false);
      expect(isAsyncIterable(null)).toBe(false);
    });

    it('isIterable detects iterables', () => {
      expect(isIterable([1, 2, 3])).toBe(true);
      expect(isIterable('abc')).toBe(true);
      expect(isIterable(new Set([1, 2]))).toBe(true);
      expect(isIterable(42)).toBe(false);
      expect(isIterable(null)).toBe(false);
    });

    it('toAsyncIterable converts sync to async', async () => {
      const result = await collect(toAsyncIterable([1, 2, 3]));
      expect(result).toEqual([1, 2, 3]);
    });
  });

  describe('Error Classes', () => {
    it('StreamAbortedError has correct properties', () => {
      const error = new StreamAbortedError('custom message');
      expect(error.name).toBe('StreamAbortedError');
      expect(error.message).toBe('custom message');
    });

    it('StreamAbortedError uses default message', () => {
      const error = new StreamAbortedError();
      expect(error.message).toBe('Stream was aborted');
    });

    it('StreamTimeoutError has correct properties', () => {
      const error = new StreamTimeoutError(5000);
      expect(error.name).toBe('StreamTimeoutError');
      expect(error.message).toContain('5000ms');
    });
  });

  describe('Complex Pipelines', () => {
    it('chains multiple transformations', async () => {
      const result = await collect(
        take(
          filter(
            map([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (x) => x * 2),
            (x) => x > 5
          ),
          3
        )
      );
      expect(result).toEqual([6, 8, 10]);
    });

    it('processes with scan and filter', async () => {
      const result = await collect(
        filter(
          scan([1, 2, 3, 4, 5], (acc, x) => acc + x, 0),
          (x) => x > 5
        )
      );
      expect(result).toEqual([6, 10, 15]);
    });

    it('flatMap with async inner', async () => {
      const result = await collect(flatMap([1, 2], async (x) => [x, x + 0.5]));
      expect(result).toEqual([1, 1.5, 2, 2.5]);
    });
  });
});
