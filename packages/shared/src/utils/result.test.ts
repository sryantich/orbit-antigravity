import { describe, it, expect } from 'vitest';
import {
  ok,
  err,
  isOk,
  isErr,
  unwrap,
  unwrapOr,
  unwrapOrElse,
  map,
  mapErr,
  andThen,
  orElse,
  fromPromise,
  tryCatch,
  all,
  match,
  type Result,
} from './result';

describe('Result type', () => {
  describe('ok', () => {
    it('creates a successful result', () => {
      const result = ok(42);
      expect(result.ok).toBe(true);
      expect(result.value).toBe(42);
    });

    it('works with different types', () => {
      expect(ok('string').value).toBe('string');
      expect(ok({ a: 1 }).value).toEqual({ a: 1 });
      expect(ok([1, 2, 3]).value).toEqual([1, 2, 3]);
      expect(ok(null).value).toBe(null);
    });
  });

  describe('err', () => {
    it('creates an error result', () => {
      const error = new Error('test error');
      const result = err(error);
      expect(result.ok).toBe(false);
      expect(result.error).toBe(error);
    });

    it('works with different error types', () => {
      expect(err('string error').error).toBe('string error');
      expect(err({ code: 404 }).error).toEqual({ code: 404 });
    });
  });

  describe('isOk', () => {
    it('returns true for Ok result', () => {
      expect(isOk(ok(42))).toBe(true);
    });

    it('returns false for Err result', () => {
      expect(isOk(err(new Error()))).toBe(false);
    });
  });

  describe('isErr', () => {
    it('returns true for Err result', () => {
      expect(isErr(err(new Error()))).toBe(true);
    });

    it('returns false for Ok result', () => {
      expect(isErr(ok(42))).toBe(false);
    });
  });

  describe('unwrap', () => {
    it('returns value for Ok result', () => {
      expect(unwrap(ok(42))).toBe(42);
    });

    it('throws for Err result', () => {
      const error = new Error('test error');
      expect(() => unwrap(err(error))).toThrow(error);
    });
  });

  describe('unwrapOr', () => {
    it('returns value for Ok result', () => {
      expect(unwrapOr(ok(42), 0)).toBe(42);
    });

    it('returns default for Err result', () => {
      expect(unwrapOr(err(new Error()), 0)).toBe(0);
    });
  });

  describe('unwrapOrElse', () => {
    it('returns value for Ok result', () => {
      expect(unwrapOrElse(ok(42), () => 0)).toBe(42);
    });

    it('returns computed default for Err result', () => {
      const result: Result<number, string> = err('error');
      expect(unwrapOrElse(result, (e) => e.length)).toBe(5);
    });
  });

  describe('map', () => {
    it('transforms Ok value', () => {
      const result = map(ok(2), (x) => x * 2);
      expect(isOk(result) && result.value).toBe(4);
    });

    it('passes through Err unchanged', () => {
      const error = new Error('test');
      const result = map(err(error), (x: number) => x * 2);
      expect(isErr(result) && result.error).toBe(error);
    });
  });

  describe('mapErr', () => {
    it('passes through Ok unchanged', () => {
      const result = mapErr(ok(42), (e: Error) => e.message);
      expect(isOk(result) && result.value).toBe(42);
    });

    it('transforms Err value', () => {
      const result = mapErr(err(new Error('test')), (e) => e.message);
      expect(isErr(result) && result.error).toBe('test');
    });
  });

  describe('andThen', () => {
    it('chains successful results', () => {
      const result = andThen(ok(2), (x) => ok(x * 2));
      expect(isOk(result) && result.value).toBe(4);
    });

    it('short-circuits on error', () => {
      const error = new Error('test');
      const result = andThen(err(error), (x: number) => ok(x * 2));
      expect(isErr(result) && result.error).toBe(error);
    });

    it('propagates error from chained function', () => {
      const error = new Error('chained error');
      const result = andThen(ok(2), () => err(error));
      expect(isErr(result) && result.error).toBe(error);
    });
  });

  describe('orElse', () => {
    it('passes through Ok unchanged', () => {
      const result = orElse(ok(42), () => ok(0));
      expect(isOk(result) && result.value).toBe(42);
    });

    it('provides alternative on Err', () => {
      const result = orElse(err('error'), () => ok(0));
      expect(isOk(result) && result.value).toBe(0);
    });

    it('can return different error type', () => {
      const result: Result<number, number> = orElse(err('error'), (e) => err(e.length));
      expect(isErr(result) && result.error).toBe(5);
    });
  });

  describe('fromPromise', () => {
    it('converts resolved promise to Ok', async () => {
      const result = await fromPromise(Promise.resolve(42));
      expect(isOk(result) && result.value).toBe(42);
    });

    it('converts rejected promise to Err', async () => {
      const error = new Error('test');
      const result = await fromPromise(Promise.reject(error));
      expect(isErr(result) && result.error).toBe(error);
    });

    it('maps error with custom function', async () => {
      const result = await fromPromise(Promise.reject(new Error('test')), (e) =>
        (e as Error).message.toUpperCase()
      );
      expect(isErr(result) && result.error).toBe('TEST');
    });
  });

  describe('tryCatch', () => {
    it('returns Ok for successful function', () => {
      const result = tryCatch(() => 42);
      expect(isOk(result) && result.value).toBe(42);
    });

    it('returns Err for throwing function', () => {
      const error = new Error('test');
      const result = tryCatch(() => {
        throw error;
      });
      expect(isErr(result) && result.error).toBe(error);
    });

    it('maps error with custom function', () => {
      const result = tryCatch(
        () => {
          throw new Error('test');
        },
        (e) => (e as Error).message
      );
      expect(isErr(result) && result.error).toBe('test');
    });
  });

  describe('all', () => {
    it('combines successful results', () => {
      const results = [ok(1), ok(2), ok(3)];
      const combined = all(results);
      expect(isOk(combined) && combined.value).toEqual([1, 2, 3]);
    });

    it('returns first error', () => {
      const error = new Error('first');
      const results = [ok(1), err(error), err(new Error('second'))];
      const combined = all(results);
      expect(isErr(combined) && combined.error).toBe(error);
    });

    it('handles empty array', () => {
      const combined = all([]);
      expect(isOk(combined) && combined.value).toEqual([]);
    });
  });

  describe('match', () => {
    it('calls ok handler for Ok result', () => {
      const result = match(ok(42), {
        ok: (v) => `value: ${v}`,
        err: (e) => `error: ${e}`,
      });
      expect(result).toBe('value: 42');
    });

    it('calls err handler for Err result', () => {
      const result = match(err('oops'), {
        ok: (v) => `value: ${v}`,
        err: (e) => `error: ${e}`,
      });
      expect(result).toBe('error: oops');
    });
  });
});
