import { describe, it, expect, vi } from 'vitest';
import {
  pipe,
  flow,
  compose,
  curry2,
  curry3,
  curry4,
  curry,
  partial,
  partialRight,
  identity,
  constant,
  always,
  not,
  and,
  or,
  noop,
  flip,
  apply,
  tap,
  trace,
  when,
  unless,
  ifElse,
  cond,
  memoize,
  memoizeBy,
  memoizeWithSize,
  once,
  times,
  after,
  before,
  prop,
  path,
  assoc,
  dissoc,
  equals,
  gt,
  gte,
  lt,
  lte,
  between,
  pipeAsync,
  flowAsync,
  tapAsync,
  compareBy,
  reverseComparator,
  combineComparators,
} from './functional';

describe('Functional Utilities', () => {
  describe('Pipe & Compose', () => {
    describe('pipe', () => {
      it('returns value when no functions', () => {
        expect(pipe(5)).toBe(5);
      });

      it('pipes through single function', () => {
        expect(pipe(5, (x) => x * 2)).toBe(10);
      });

      it('pipes through multiple functions', () => {
        const result = pipe(
          5,
          (x) => x * 2,
          (x) => x + 1,
          (x) => x.toString()
        );
        expect(result).toBe('11');
      });

      it('handles type transformations', () => {
        const result = pipe(
          'hello',
          (s) => s.length,
          (n) => n * 2,
          (n) => n > 5
        );
        expect(result).toBe(true);
      });
    });

    describe('flow', () => {
      it('creates a function from single function', () => {
        const fn = flow((x: number) => x * 2);
        expect(fn(5)).toBe(10);
      });

      it('creates a function from multiple functions', () => {
        const fn = flow(
          (x: number) => x * 2,
          (x) => x + 1,
          (x) => x.toString()
        );
        expect(fn(5)).toBe('11');
      });

      it('can be reused', () => {
        const double = flow((x: number) => x * 2);
        expect(double(5)).toBe(10);
        expect(double(10)).toBe(20);
      });
    });

    describe('compose', () => {
      it('composes single function', () => {
        const fn = compose((x: number) => x * 2);
        expect(fn(5)).toBe(10);
      });

      it('composes multiple functions right to left', () => {
        const fn = compose(
          (x: number) => x.toString(),
          (x: number) => x + 1,
          (x: number) => x * 2
        );
        expect(fn(5)).toBe('11');
      });

      it('is opposite of flow', () => {
        const add1 = (x: number) => x + 1;
        const mult2 = (x: number) => x * 2;

        const flowFn = flow(add1, mult2);
        const composeFn = compose(mult2, add1);

        expect(flowFn(5)).toBe(composeFn(5));
      });
    });
  });

  describe('Currying', () => {
    describe('curry2', () => {
      it('curries a binary function', () => {
        const add = (a: number, b: number) => a + b;
        const curriedAdd = curry2(add);

        expect(curriedAdd(1)(2)).toBe(3);
      });

      it('allows partial application', () => {
        const add = (a: number, b: number) => a + b;
        const add5 = curry2(add)(5);

        expect(add5(10)).toBe(15);
        expect(add5(20)).toBe(25);
      });
    });

    describe('curry3', () => {
      it('curries a ternary function', () => {
        const add3 = (a: number, b: number, c: number) => a + b + c;
        const curried = curry3(add3);

        expect(curried(1)(2)(3)).toBe(6);
      });
    });

    describe('curry4', () => {
      it('curries a quaternary function', () => {
        const add4 = (a: number, b: number, c: number, d: number) => a + b + c + d;
        const curried = curry4(add4);

        expect(curried(1)(2)(3)(4)).toBe(10);
      });
    });

    describe('curry', () => {
      it('curries functions with any arity', () => {
        const add3 = (a: number, b: number, c: number) => a + b + c;
        const curried = curry(add3);

        expect(curried(1)(2)(3)).toBe(6);
      });

      it('allows multiple arguments at once', () => {
        const add3 = (a: number, b: number, c: number) => a + b + c;
        const curried = curry(add3);

        expect(curried(1, 2)(3)).toBe(6);
        expect(curried(1)(2, 3)).toBe(6);
        expect(curried(1, 2, 3)).toBe(6);
      });
    });

    describe('partial', () => {
      it('partially applies first argument', () => {
        const greet = (greeting: string, name: string) => `${greeting}, ${name}!`;
        const sayHello = partial(greet, 'Hello');

        expect(sayHello('World')).toBe('Hello, World!');
      });
    });

    describe('partialRight', () => {
      it('partially applies last argument', () => {
        const greet = (greeting: string, name: string) => `${greeting}, ${name}!`;
        const greetWorld = partialRight(greet, 'World');

        expect(greetWorld('Hello')).toBe('Hello, World!');
      });
    });
  });

  describe('Function Combinators', () => {
    describe('identity', () => {
      it('returns the same value', () => {
        expect(identity(5)).toBe(5);
        expect(identity('hello')).toBe('hello');
        const obj = { a: 1 };
        expect(identity(obj)).toBe(obj);
      });
    });

    describe('constant', () => {
      it('always returns the same value', () => {
        const five = constant(5);
        expect(five()).toBe(5);
        expect(five()).toBe(5);
      });
    });

    describe('always', () => {
      it('ignores argument and returns value', () => {
        const five = always(5);
        expect(five(10)).toBe(5);
        expect(five('ignored')).toBe(5);
      });
    });

    describe('not', () => {
      it('negates a predicate', () => {
        const isPositive = (n: number) => n > 0;
        const isNotPositive = not(isPositive);

        expect(isNotPositive(5)).toBe(false);
        expect(isNotPositive(-5)).toBe(true);
        expect(isNotPositive(0)).toBe(true);
      });
    });

    describe('and', () => {
      it('combines predicates with AND', () => {
        const isPositive = (n: number) => n > 0;
        const isEven = (n: number) => n % 2 === 0;
        const isPositiveEven = and(isPositive, isEven);

        expect(isPositiveEven(4)).toBe(true);
        expect(isPositiveEven(3)).toBe(false);
        expect(isPositiveEven(-4)).toBe(false);
      });

      it('short-circuits on first false', () => {
        const alwaysFalse = vi.fn(() => false);
        const neverCalled = vi.fn(() => true);

        and(alwaysFalse, neverCalled)(5);
        expect(alwaysFalse).toHaveBeenCalled();
        expect(neverCalled).not.toHaveBeenCalled();
      });
    });

    describe('or', () => {
      it('combines predicates with OR', () => {
        const isZero = (n: number) => n === 0;
        const isPositive = (n: number) => n > 0;
        const isNonNegative = or(isZero, isPositive);

        expect(isNonNegative(5)).toBe(true);
        expect(isNonNegative(0)).toBe(true);
        expect(isNonNegative(-5)).toBe(false);
      });

      it('short-circuits on first true', () => {
        const alwaysTrue = vi.fn(() => true);
        const neverCalled = vi.fn(() => false);

        or(alwaysTrue, neverCalled)(5);
        expect(alwaysTrue).toHaveBeenCalled();
        expect(neverCalled).not.toHaveBeenCalled();
      });
    });

    describe('noop', () => {
      it('does nothing', () => {
        expect(noop()).toBeUndefined();
      });
    });

    describe('flip', () => {
      it('flips binary function arguments', () => {
        const div = (a: number, b: number) => a / b;
        const flippedDiv = flip(div);

        expect(div(10, 2)).toBe(5);
        expect(flippedDiv(10, 2)).toBe(0.2);
      });
    });

    describe('apply', () => {
      it('applies function with args array', () => {
        const add = (a: number, b: number, c: number) => a + b + c;
        expect(apply(add, [1, 2, 3])).toBe(6);
      });
    });

    describe('tap', () => {
      it('executes side effect and returns value', () => {
        const sideEffect = vi.fn();
        const tapped = tap(sideEffect);

        const result = tapped(5);
        expect(result).toBe(5);
        expect(sideEffect).toHaveBeenCalledWith(5);
      });

      it('works in pipes', () => {
        const log = vi.fn();
        const result = pipe(
          5,
          (x) => x * 2,
          tap(log),
          (x) => x + 1
        );

        expect(result).toBe(11);
        expect(log).toHaveBeenCalledWith(10);
      });
    });

    describe('trace', () => {
      it('logs and returns value', () => {
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const traced = trace('value:');

        const result = traced(42);
        expect(result).toBe(42);
        expect(consoleSpy).toHaveBeenCalledWith('value:', 42);

        consoleSpy.mockRestore();
      });
    });
  });

  describe('Conditional Functions', () => {
    describe('when', () => {
      it('applies function when predicate is true', () => {
        const double = (n: number) => n * 2;
        const doubleIfPositive = when((n: number) => n > 0, double);

        expect(doubleIfPositive(5)).toBe(10);
        expect(doubleIfPositive(-5)).toBe(-5);
      });
    });

    describe('unless', () => {
      it('applies function unless predicate is true', () => {
        const double = (n: number) => n * 2;
        const doubleUnlessPositive = unless((n: number) => n > 0, double);

        expect(doubleUnlessPositive(5)).toBe(5);
        expect(doubleUnlessPositive(-5)).toBe(-10);
      });
    });

    describe('ifElse', () => {
      it('applies onTrue when predicate is true', () => {
        const abs = ifElse(
          (n: number) => n >= 0,
          identity,
          (n: number) => -n
        );

        expect(abs(5)).toBe(5);
        expect(abs(-5)).toBe(5);
      });
    });

    describe('cond', () => {
      it('returns first matching condition', () => {
        const grade = cond<number, string>(
          [
            [(n) => n >= 90, () => 'A'],
            [(n) => n >= 80, () => 'B'],
            [(n) => n >= 70, () => 'C'],
            [(n) => n >= 60, () => 'D'],
          ],
          () => 'F'
        );

        expect(grade(95)).toBe('A');
        expect(grade(85)).toBe('B');
        expect(grade(75)).toBe('C');
        expect(grade(65)).toBe('D');
        expect(grade(55)).toBe('F');
      });

      it('returns undefined when no match and no default', () => {
        const check = cond<number, string>([[(n) => n > 100, () => 'big']]);
        expect(check(50)).toBeUndefined();
      });
    });
  });

  describe('Memoization', () => {
    describe('memoize', () => {
      it('caches results', () => {
        const expensive = vi.fn((n: number) => n * 2);
        const memoized = memoize(expensive);

        expect(memoized(5)).toBe(10);
        expect(memoized(5)).toBe(10);
        expect(expensive).toHaveBeenCalledTimes(1);
      });

      it('uses different cache for different args', () => {
        const expensive = vi.fn((n: number) => n * 2);
        const memoized = memoize(expensive);

        expect(memoized(5)).toBe(10);
        expect(memoized(10)).toBe(20);
        expect(expensive).toHaveBeenCalledTimes(2);
      });
    });

    describe('memoizeBy', () => {
      it('uses custom key function', () => {
        interface Point {
          x: number;
          y: number;
        }
        const expensive = vi.fn((p: Point) => p.x + p.y);
        const memoized = memoizeBy(expensive, (p) => `${p.x},${p.y}`);

        expect(memoized({ x: 1, y: 2 })).toBe(3);
        expect(memoized({ x: 1, y: 2 })).toBe(3);
        expect(expensive).toHaveBeenCalledTimes(1);
      });
    });

    describe('memoizeWithSize', () => {
      it('limits cache size', () => {
        const expensive = vi.fn((n: number) => n * 2);
        const memoized = memoizeWithSize(expensive, 2);

        memoized(1); // cache: [1]
        memoized(2); // cache: [1, 2]
        memoized(3); // cache: [2, 3] - 1 evicted

        memoized(1); // 1 not in cache, recomputed
        expect(expensive).toHaveBeenCalledTimes(4);
      });
    });
  });

  describe('Once / Times', () => {
    describe('once', () => {
      it('calls function only once', () => {
        const fn = vi.fn(() => 42);
        const onceFn = once(fn);

        expect(onceFn()).toBe(42);
        expect(onceFn()).toBe(42);
        expect(fn).toHaveBeenCalledTimes(1);
      });
    });

    describe('times', () => {
      it('calls function at most n times', () => {
        const fn = vi.fn((n: number) => n * 2);
        const timesFn = times(2, fn);

        expect(timesFn(1)).toBe(2);
        expect(timesFn(2)).toBe(4);
        expect(timesFn(3)).toBe(4); // Returns last result
        expect(fn).toHaveBeenCalledTimes(2);
      });
    });

    describe('after', () => {
      it('calls function only after n calls', () => {
        const fn = vi.fn(() => 'done');
        const afterFn = after(3, fn);

        expect(afterFn()).toBeUndefined();
        expect(afterFn()).toBeUndefined();
        expect(afterFn()).toBe('done');
        expect(afterFn()).toBe('done');
        expect(fn).toHaveBeenCalledTimes(2);
      });
    });

    describe('before', () => {
      it('calls function only before n calls', () => {
        let counter = 0;
        const fn = vi.fn(() => ++counter);
        const beforeFn = before(3, fn);

        expect(beforeFn()).toBe(1);
        expect(beforeFn()).toBe(2);
        expect(beforeFn()).toBe(2); // Returns last result
        expect(fn).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Property Access', () => {
    describe('prop', () => {
      it('gets a property', () => {
        const getName = prop('name');
        expect(getName({ name: 'Alice', age: 30 })).toBe('Alice');
      });
    });

    describe('path', () => {
      it('gets nested property', () => {
        const getCity = path<string>('address.city');
        const obj = { address: { city: 'NYC' } };
        expect(getCity(obj)).toBe('NYC');
      });

      it('returns undefined for missing path', () => {
        const getCity = path<string>('address.city');
        expect(getCity({ name: 'Alice' })).toBeUndefined();
      });

      it('handles null in path', () => {
        const getCity = path<string>('address.city');
        expect(getCity({ address: null })).toBeUndefined();
      });
    });

    describe('assoc', () => {
      it('sets a property immutably', () => {
        const setName = assoc('name', 'Bob');
        const obj = { name: 'Alice', age: 30 };
        const result = setName(obj);

        expect(result).toEqual({ name: 'Bob', age: 30 });
        expect(obj.name).toBe('Alice'); // Original unchanged
      });
    });

    describe('dissoc', () => {
      it('removes a property immutably', () => {
        const removeName = dissoc('name');
        const obj = { name: 'Alice', age: 30 };
        const result = removeName(obj);

        expect(result).toEqual({ age: 30 });
        expect(obj).toHaveProperty('name'); // Original unchanged
      });
    });
  });

  describe('Comparison Functions', () => {
    describe('equals', () => {
      it('checks equality', () => {
        const is5 = equals(5);
        expect(is5(5)).toBe(true);
        expect(is5(10)).toBe(false);
      });
    });

    describe('gt', () => {
      it('checks greater than', () => {
        const gt5 = gt(5);
        expect(gt5(10)).toBe(true);
        expect(gt5(5)).toBe(false);
        expect(gt5(3)).toBe(false);
      });
    });

    describe('gte', () => {
      it('checks greater than or equal', () => {
        const gte5 = gte(5);
        expect(gte5(10)).toBe(true);
        expect(gte5(5)).toBe(true);
        expect(gte5(3)).toBe(false);
      });
    });

    describe('lt', () => {
      it('checks less than', () => {
        const lt5 = lt(5);
        expect(lt5(3)).toBe(true);
        expect(lt5(5)).toBe(false);
        expect(lt5(10)).toBe(false);
      });
    });

    describe('lte', () => {
      it('checks less than or equal', () => {
        const lte5 = lte(5);
        expect(lte5(3)).toBe(true);
        expect(lte5(5)).toBe(true);
        expect(lte5(10)).toBe(false);
      });
    });

    describe('between', () => {
      it('checks if value is between min and max', () => {
        const between5and10 = between(5, 10);
        expect(between5and10(7)).toBe(true);
        expect(between5and10(5)).toBe(true);
        expect(between5and10(10)).toBe(true);
        expect(between5and10(4)).toBe(false);
        expect(between5and10(11)).toBe(false);
      });
    });
  });

  describe('Async Variants', () => {
    describe('pipeAsync', () => {
      it('pipes through async functions', async () => {
        const result = await pipeAsync(
          5,
          async (x) => x * 2,
          async (x) => x + 1
        );
        expect(result).toBe(11);
      });

      it('handles mixed sync/async', async () => {
        const result = await pipeAsync(
          5,
          (x) => x * 2,
          async (x) => x + 1,
          (x) => x.toString()
        );
        expect(result).toBe('11');
      });
    });

    describe('flowAsync', () => {
      it('creates async flow', async () => {
        const fn = flowAsync(
          async (x: number) => x * 2,
          async (x) => x + 1
        );
        expect(await fn(5)).toBe(11);
      });
    });

    describe('tapAsync', () => {
      it('executes async side effect', async () => {
        const sideEffect = vi.fn(async () => {});
        const tapped = tapAsync(sideEffect);

        const result = await tapped(5);
        expect(result).toBe(5);
        expect(sideEffect).toHaveBeenCalledWith(5);
      });
    });
  });

  describe('Comparators', () => {
    describe('compareBy', () => {
      it('creates comparator from mapping', () => {
        const byLength = compareBy((s: string) => s.length);
        const arr = ['ccc', 'a', 'bb'];
        expect(arr.sort(byLength)).toEqual(['a', 'bb', 'ccc']);
      });
    });

    describe('reverseComparator', () => {
      it('reverses sort order', () => {
        const byLength = compareBy((s: string) => s.length);
        const byLengthDesc = reverseComparator(byLength);
        const arr = ['a', 'ccc', 'bb'];
        expect(arr.sort(byLengthDesc)).toEqual(['ccc', 'bb', 'a']);
      });
    });

    describe('combineComparators', () => {
      it('sorts by multiple keys', () => {
        interface Person {
          name: string;
          age: number;
        }
        const byAge = compareBy((p: Person) => p.age);
        const byName = compareBy((p: Person) => p.name);
        const combined = combineComparators(byAge, byName);

        const people: Person[] = [
          { name: 'Charlie', age: 30 },
          { name: 'Alice', age: 25 },
          { name: 'Bob', age: 30 },
        ];

        expect(people.sort(combined)).toEqual([
          { name: 'Alice', age: 25 },
          { name: 'Bob', age: 30 },
          { name: 'Charlie', age: 30 },
        ]);
      });
    });
  });
});
