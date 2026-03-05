import { describe, it, expect } from 'vitest';
import {
  deepEqual,
  shallowEqual,
  diff,
  getChanges,
  hasDifferences,
  diffSummary,
  applyDiff,
  reverseDiff,
  formatDiff,
  filterDiff,
  filterDiffByPath,
  getChangedPaths,
  hasPathChanged,
  merge3Way,
} from './diff';

describe('Diff Utilities', () => {
  describe('deepEqual', () => {
    it('compares primitives', () => {
      expect(deepEqual(1, 1)).toBe(true);
      expect(deepEqual(1, 2)).toBe(false);
      expect(deepEqual('a', 'a')).toBe(true);
      expect(deepEqual(true, true)).toBe(true);
      expect(deepEqual(null, null)).toBe(true);
      expect(deepEqual(undefined, undefined)).toBe(true);
    });

    it('handles null and undefined', () => {
      expect(deepEqual(null, undefined)).toBe(false);
      expect(deepEqual(null, {})).toBe(false);
      expect(deepEqual(undefined, {})).toBe(false);
    });

    it('compares dates', () => {
      const d1 = new Date('2024-01-15');
      const d2 = new Date('2024-01-15');
      const d3 = new Date('2024-01-16');

      expect(deepEqual(d1, d2)).toBe(true);
      expect(deepEqual(d1, d3)).toBe(false);
    });

    it('compares regexps', () => {
      expect(deepEqual(/abc/i, /abc/i)).toBe(true);
      expect(deepEqual(/abc/i, /abc/)).toBe(false);
      expect(deepEqual(/abc/, /def/)).toBe(false);
    });

    it('compares arrays', () => {
      expect(deepEqual([1, 2, 3], [1, 2, 3])).toBe(true);
      expect(deepEqual([1, 2, 3], [1, 2, 4])).toBe(false);
      expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);
      expect(deepEqual([[1, 2]], [[1, 2]])).toBe(true);
    });

    it('compares maps', () => {
      const m1 = new Map([
        ['a', 1],
        ['b', 2],
      ]);
      const m2 = new Map([
        ['a', 1],
        ['b', 2],
      ]);
      const m3 = new Map([
        ['a', 1],
        ['b', 3],
      ]);

      expect(deepEqual(m1, m2)).toBe(true);
      expect(deepEqual(m1, m3)).toBe(false);
    });

    it('compares sets', () => {
      const s1 = new Set([1, 2, 3]);
      const s2 = new Set([1, 2, 3]);
      const s3 = new Set([1, 2, 4]);

      expect(deepEqual(s1, s2)).toBe(true);
      expect(deepEqual(s1, s3)).toBe(false);
    });

    it('compares objects', () => {
      expect(deepEqual({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(true);
      expect(deepEqual({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false);
      expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    });

    it('compares nested objects', () => {
      const obj1 = { a: { b: { c: 1 } } };
      const obj2 = { a: { b: { c: 1 } } };
      const obj3 = { a: { b: { c: 2 } } };

      expect(deepEqual(obj1, obj2)).toBe(true);
      expect(deepEqual(obj1, obj3)).toBe(false);
    });
  });

  describe('shallowEqual', () => {
    it('compares primitives', () => {
      expect(shallowEqual(1, 1)).toBe(true);
      expect(shallowEqual('a', 'a')).toBe(true);
    });

    it('compares arrays shallowly', () => {
      expect(shallowEqual([1, 2, 3], [1, 2, 3])).toBe(true);
      const obj = { a: 1 };
      expect(shallowEqual([obj], [obj])).toBe(true);
      expect(shallowEqual([{ a: 1 }], [{ a: 1 }])).toBe(false); // Different refs
    });

    it('compares objects shallowly', () => {
      expect(shallowEqual({ a: 1 }, { a: 1 })).toBe(true);
      const nested = { b: 2 };
      expect(shallowEqual({ a: nested }, { a: nested })).toBe(true);
      expect(shallowEqual({ a: { b: 2 } }, { a: { b: 2 } })).toBe(false);
    });
  });

  describe('diff', () => {
    it('detects no changes', () => {
      const obj = { a: 1, b: 2 };
      expect(diff(obj, obj)).toEqual([]);
      expect(diff({ a: 1 }, { a: 1 })).toEqual([]);
    });

    it('detects added properties', () => {
      const result = diff({ a: 1 }, { a: 1, b: 2 });
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ type: 'added', path: 'b', newValue: 2 });
    });

    it('detects removed properties', () => {
      const result = diff({ a: 1, b: 2 }, { a: 1 });
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ type: 'removed', path: 'b', oldValue: 2 });
    });

    it('detects changed properties', () => {
      const result = diff({ a: 1 }, { a: 2 });
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ type: 'changed', path: 'a', oldValue: 1, newValue: 2 });
    });

    it('handles nested objects', () => {
      const old = { a: { b: 1, c: 2 } };
      const neo = { a: { b: 1, c: 3, d: 4 } };
      const result = diff(old, neo);

      expect(result).toContainEqual({ type: 'changed', path: 'a.c', oldValue: 2, newValue: 3 });
      expect(result).toContainEqual({ type: 'added', path: 'a.d', newValue: 4 });
    });

    it('handles arrays', () => {
      const result = diff([1, 2, 3], [1, 2, 4]);
      expect(result).toContainEqual({ type: 'changed', path: '[2]', oldValue: 3, newValue: 4 });
    });

    it('handles array length changes', () => {
      const added = diff([1, 2], [1, 2, 3]);
      expect(added).toContainEqual({ type: 'added', path: '[2]', newValue: 3 });

      const removed = diff([1, 2, 3], [1, 2]);
      expect(removed).toContainEqual({ type: 'removed', path: '[2]', oldValue: 3 });
    });

    it('respects includeUnchanged option', () => {
      const result = diff({ a: 1, b: 2 }, { a: 1, b: 3 }, { includeUnchanged: true });
      expect(result).toContainEqual({ type: 'unchanged', path: 'a', oldValue: 1, newValue: 1 });
    });

    it('respects maxDepth option', () => {
      const old = { a: { b: { c: 1 } } };
      const neo = { a: { b: { c: 2 } } };

      const result = diff(old, neo, { maxDepth: 1 });
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('a');
      expect(result[0].type).toBe('changed');
    });

    it('respects ignorePaths option', () => {
      const result = diff({ a: 1, b: 2, c: 3 }, { a: 1, b: 5, c: 6 }, { ignorePaths: ['b'] });
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('c');
    });

    it('respects ignoreKeys option', () => {
      const result = diff(
        { a: { timestamp: 1, value: 'x' } },
        { a: { timestamp: 2, value: 'y' } },
        { ignoreKeys: ['timestamp'] }
      );
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('a.value');
    });
  });

  describe('getChanges', () => {
    it('returns only changed values', () => {
      const result = getChanges({ a: 1, b: 2 }, { a: 1, b: 3 });
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('b');
    });
  });

  describe('hasDifferences', () => {
    it('returns true if there are differences', () => {
      expect(hasDifferences({ a: 1 }, { a: 2 })).toBe(true);
      expect(hasDifferences({ a: 1 }, { a: 1, b: 2 })).toBe(true);
    });

    it('returns false if no differences', () => {
      expect(hasDifferences({ a: 1 }, { a: 1 })).toBe(false);
    });
  });

  describe('diffSummary', () => {
    it('counts changes by type', () => {
      const old = { a: 1, b: 2, c: 3 };
      const neo = { a: 2, c: 3, d: 4 };
      const summary = diffSummary(old, neo);

      expect(summary.added).toBe(1); // d
      expect(summary.removed).toBe(1); // b
      expect(summary.changed).toBe(1); // a
    });
  });

  describe('applyDiff', () => {
    it('applies additions', () => {
      const result = applyDiff({ a: 1 }, [{ type: 'added', path: 'b', newValue: 2 }]);
      expect(result).toEqual({ a: 1, b: 2 });
    });

    it('applies removals', () => {
      const result = applyDiff({ a: 1, b: 2 }, [{ type: 'removed', path: 'b', oldValue: 2 }]);
      expect(result).toEqual({ a: 1 });
    });

    it('applies changes', () => {
      const result = applyDiff({ a: 1 }, [
        { type: 'changed', path: 'a', oldValue: 1, newValue: 2 },
      ]);
      expect(result).toEqual({ a: 2 });
    });

    it('applies nested changes', () => {
      const result = applyDiff({ a: { b: 1 } }, [
        { type: 'changed', path: 'a.b', oldValue: 1, newValue: 2 },
      ]);
      expect(result).toEqual({ a: { b: 2 } });
    });

    it('is immutable', () => {
      const original = { a: 1 };
      const result = applyDiff(original, [{ type: 'added', path: 'b', newValue: 2 }]);
      expect(original).toEqual({ a: 1 });
      expect(result).not.toBe(original);
    });
  });

  describe('reverseDiff', () => {
    it('reverses additions to removals', () => {
      const diffs = [{ type: 'added' as const, path: 'a', newValue: 1 }];
      const reversed = reverseDiff(diffs);
      expect(reversed[0]).toEqual({ type: 'removed', path: 'a', oldValue: 1 });
    });

    it('reverses removals to additions', () => {
      const diffs = [{ type: 'removed' as const, path: 'a', oldValue: 1 }];
      const reversed = reverseDiff(diffs);
      expect(reversed[0]).toEqual({ type: 'added', path: 'a', newValue: 1 });
    });

    it('swaps old and new in changes', () => {
      const diffs = [{ type: 'changed' as const, path: 'a', oldValue: 1, newValue: 2 }];
      const reversed = reverseDiff(diffs);
      expect(reversed[0]).toEqual({ type: 'changed', path: 'a', oldValue: 2, newValue: 1 });
    });
  });

  describe('formatDiff', () => {
    it('formats diff as string', () => {
      const diffs = [
        { type: 'added' as const, path: 'a', newValue: 1 },
        { type: 'removed' as const, path: 'b', oldValue: 2 },
        { type: 'changed' as const, path: 'c', oldValue: 3, newValue: 4 },
      ];
      const formatted = formatDiff(diffs);

      expect(formatted).toContain('+ a: 1');
      expect(formatted).toContain('- b: 2');
      expect(formatted).toContain('~ c: 3 → 4');
    });
  });

  describe('filterDiff', () => {
    it('filters by type', () => {
      const diffs = [
        { type: 'added' as const, path: 'a', newValue: 1 },
        { type: 'removed' as const, path: 'b', oldValue: 2 },
        { type: 'changed' as const, path: 'c', oldValue: 3, newValue: 4 },
      ];

      expect(filterDiff(diffs, ['added'])).toHaveLength(1);
      expect(filterDiff(diffs, ['added', 'removed'])).toHaveLength(2);
    });
  });

  describe('filterDiffByPath', () => {
    it('filters by path pattern', () => {
      const diffs = [
        { type: 'changed' as const, path: 'user.name', oldValue: 'a', newValue: 'b' },
        { type: 'changed' as const, path: 'user.email', oldValue: 'x', newValue: 'y' },
        { type: 'changed' as const, path: 'settings.theme', oldValue: 'dark', newValue: 'light' },
      ];

      expect(filterDiffByPath(diffs, /^user\./)).toHaveLength(2);
      expect(filterDiffByPath(diffs, 'settings')).toHaveLength(1);
    });
  });

  describe('getChangedPaths', () => {
    it('returns all changed paths', () => {
      const paths = getChangedPaths({ a: 1, b: 2 }, { a: 1, b: 3, c: 4 });
      expect(paths).toContain('b');
      expect(paths).toContain('c');
      expect(paths).not.toContain('a');
    });
  });

  describe('hasPathChanged', () => {
    it('returns true for changed path', () => {
      expect(hasPathChanged({ a: 1 }, { a: 2 }, 'a')).toBe(true);
    });

    it('returns true for nested changes', () => {
      expect(hasPathChanged({ a: { b: 1 } }, { a: { b: 2 } }, 'a')).toBe(true);
    });

    it('returns false for unchanged path', () => {
      expect(hasPathChanged({ a: 1, b: 2 }, { a: 1, b: 3 }, 'a')).toBe(false);
    });
  });

  describe('merge3Way', () => {
    it('merges non-conflicting changes', () => {
      const base = { a: 1, b: 2, c: 3 };
      const left = { a: 1, b: 5, c: 3 }; // Changed b
      const right = { a: 1, b: 2, c: 6 }; // Changed c

      const { result, conflicts } = merge3Way(base, left, right);

      expect(conflicts).toHaveLength(0);
      expect(result).toEqual({ a: 1, b: 5, c: 6 });
    });

    it('handles additions from both sides', () => {
      const base = { a: 1 };
      const left = { a: 1, b: 2 }; // Added b
      const right = { a: 1, c: 3 }; // Added c

      const { result, conflicts } = merge3Way(base, left, right);

      expect(conflicts).toHaveLength(0);
      expect(result).toEqual({ a: 1, b: 2, c: 3 });
    });

    it('detects conflicts', () => {
      const base = { a: 1 };
      const left = { a: 2 }; // Changed a to 2
      const right = { a: 3 }; // Changed a to 3

      const { conflicts } = merge3Way(base, left, right);

      expect(conflicts).toHaveLength(1);
      expect(conflicts[0]).toEqual({
        path: 'a',
        base: 1,
        left: 2,
        right: 3,
      });
    });

    it('no conflict if both change to same value', () => {
      const base = { a: 1 };
      const left = { a: 2 };
      const right = { a: 2 };

      const { result, conflicts } = merge3Way(base, left, right);

      expect(conflicts).toHaveLength(0);
      expect(result).toEqual({ a: 2 });
    });
  });
});
