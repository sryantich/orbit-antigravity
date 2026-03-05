import { describe, it, expect } from 'vitest';
import {
  ascending,
  descending,
  stringAscending,
  stringAscendingIgnoreCase,
  compareBy,
  reverseComparator,
  chainComparators,
  binarySearch,
  binarySearchBy,
  lowerBound,
  upperBound,
  equalRange,
  countEqual,
  isSorted,
  isStrictlySorted,
  sortedInsert,
  sortedInsertUnique,
  sortedRemove,
  sortedRemoveAll,
  sortedContains,
  sortedUnique,
  sortedMerge,
  sortedUnion,
  sortedIntersection,
  sortedDifference,
  sortedSymmetricDifference,
  sortedIsSubset,
  sortedEquals,
  sortedRange,
  sortedRangeCount,
  sortedNearest,
  createSortedArray,
} from './sorted';

describe('Sorted Array Utilities', () => {
  describe('Comparators', () => {
    describe('ascending', () => {
      it('compares numbers in ascending order', () => {
        expect(ascending(1, 2)).toBeLessThan(0);
        expect(ascending(2, 1)).toBeGreaterThan(0);
        expect(ascending(1, 1)).toBe(0);
      });
    });

    describe('descending', () => {
      it('compares numbers in descending order', () => {
        expect(descending(1, 2)).toBeGreaterThan(0);
        expect(descending(2, 1)).toBeLessThan(0);
        expect(descending(1, 1)).toBe(0);
      });
    });

    describe('stringAscending', () => {
      it('compares strings case-sensitively', () => {
        expect(stringAscending('a', 'b')).toBeLessThan(0);
        expect(stringAscending('b', 'a')).toBeGreaterThan(0);
        expect(stringAscending('a', 'a')).toBe(0);
      });
    });

    describe('stringAscendingIgnoreCase', () => {
      it('compares strings case-insensitively', () => {
        expect(stringAscendingIgnoreCase('a', 'B')).toBeLessThan(0);
        expect(stringAscendingIgnoreCase('A', 'a')).toBe(0);
      });
    });

    describe('compareBy', () => {
      it('creates comparator from key extractor', () => {
        interface Item {
          value: number;
        }
        const cmp = compareBy<Item, number>((item) => item.value);
        expect(cmp({ value: 1 }, { value: 2 })).toBeLessThan(0);
        expect(cmp({ value: 2 }, { value: 1 })).toBeGreaterThan(0);
      });
    });

    describe('reverseComparator', () => {
      it('reverses comparison order', () => {
        const reversed = reverseComparator(ascending);
        expect(reversed(1, 2)).toBeGreaterThan(0);
        expect(reversed(2, 1)).toBeLessThan(0);
      });
    });

    describe('chainComparators', () => {
      it('chains multiple comparators', () => {
        interface Item {
          a: number;
          b: number;
        }
        const cmp = chainComparators<Item>(
          compareBy((x) => x.a),
          compareBy((x) => x.b)
        );

        expect(cmp({ a: 1, b: 1 }, { a: 2, b: 1 })).toBeLessThan(0);
        expect(cmp({ a: 1, b: 1 }, { a: 1, b: 2 })).toBeLessThan(0);
        expect(cmp({ a: 1, b: 2 }, { a: 1, b: 1 })).toBeGreaterThan(0);
      });
    });
  });

  describe('Binary Search', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    describe('binarySearch', () => {
      it('finds element in array', () => {
        expect(binarySearch(arr, 5)).toBe(4);
        expect(binarySearch(arr, 1)).toBe(0);
        expect(binarySearch(arr, 10)).toBe(9);
      });

      it('returns -1 for missing element', () => {
        expect(binarySearch(arr, 0)).toBe(-1);
        expect(binarySearch(arr, 11)).toBe(-1);
        expect(binarySearch(arr, 5.5)).toBe(-1);
      });

      it('handles empty array', () => {
        expect(binarySearch([], 5)).toBe(-1);
      });

      it('handles single element', () => {
        expect(binarySearch([5], 5)).toBe(0);
        expect(binarySearch([5], 3)).toBe(-1);
      });
    });

    describe('binarySearchBy', () => {
      const items = [{ id: 1 }, { id: 3 }, { id: 5 }, { id: 7 }];

      it('finds element by key', () => {
        expect(binarySearchBy(items, 3, (x) => x.id)).toBe(1);
        expect(binarySearchBy(items, 5, (x) => x.id)).toBe(2);
      });

      it('returns -1 for missing key', () => {
        expect(binarySearchBy(items, 2, (x) => x.id)).toBe(-1);
      });
    });

    describe('lowerBound', () => {
      it('finds first element not less than target', () => {
        expect(lowerBound([1, 3, 5, 7], 3)).toBe(1);
        expect(lowerBound([1, 3, 5, 7], 4)).toBe(2);
        expect(lowerBound([1, 3, 5, 7], 0)).toBe(0);
        expect(lowerBound([1, 3, 5, 7], 8)).toBe(4);
      });

      it('handles duplicates', () => {
        expect(lowerBound([1, 2, 2, 2, 3], 2)).toBe(1);
      });
    });

    describe('upperBound', () => {
      it('finds first element greater than target', () => {
        expect(upperBound([1, 3, 5, 7], 3)).toBe(2);
        expect(upperBound([1, 3, 5, 7], 4)).toBe(2);
        expect(upperBound([1, 3, 5, 7], 0)).toBe(0);
        expect(upperBound([1, 3, 5, 7], 7)).toBe(4);
      });

      it('handles duplicates', () => {
        expect(upperBound([1, 2, 2, 2, 3], 2)).toBe(4);
      });
    });

    describe('equalRange', () => {
      it('finds range of equal elements', () => {
        expect(equalRange([1, 2, 2, 2, 3], 2)).toEqual([1, 4]);
        expect(equalRange([1, 2, 3], 2)).toEqual([1, 2]);
        expect(equalRange([1, 2, 3], 4)).toEqual([3, 3]);
      });
    });

    describe('countEqual', () => {
      it('counts equal elements', () => {
        expect(countEqual([1, 2, 2, 2, 3], 2)).toBe(3);
        expect(countEqual([1, 2, 3], 2)).toBe(1);
        expect(countEqual([1, 2, 3], 4)).toBe(0);
      });
    });
  });

  describe('Sorted Array Operations', () => {
    describe('isSorted', () => {
      it('returns true for sorted array', () => {
        expect(isSorted([1, 2, 3, 4, 5])).toBe(true);
        expect(isSorted([1, 1, 2, 2, 3])).toBe(true);
        expect(isSorted([])).toBe(true);
        expect(isSorted([1])).toBe(true);
      });

      it('returns false for unsorted array', () => {
        expect(isSorted([1, 3, 2])).toBe(false);
        expect(isSorted([5, 4, 3, 2, 1])).toBe(false);
      });

      it('works with custom comparator', () => {
        expect(isSorted([5, 4, 3, 2, 1], descending)).toBe(true);
      });
    });

    describe('isStrictlySorted', () => {
      it('returns true for strictly sorted array', () => {
        expect(isStrictlySorted([1, 2, 3, 4, 5])).toBe(true);
      });

      it('returns false for array with duplicates', () => {
        expect(isStrictlySorted([1, 2, 2, 3])).toBe(false);
      });
    });

    describe('sortedInsert', () => {
      it('inserts element maintaining order', () => {
        expect(sortedInsert([1, 3, 5], 2)).toEqual([1, 2, 3, 5]);
        expect(sortedInsert([1, 3, 5], 0)).toEqual([0, 1, 3, 5]);
        expect(sortedInsert([1, 3, 5], 6)).toEqual([1, 3, 5, 6]);
      });

      it('handles empty array', () => {
        expect(sortedInsert([], 5)).toEqual([5]);
      });

      it('allows duplicates', () => {
        expect(sortedInsert([1, 2, 3], 2)).toEqual([1, 2, 2, 3]);
      });
    });

    describe('sortedInsertUnique', () => {
      it('inserts unique element', () => {
        const [result, inserted] = sortedInsertUnique([1, 3, 5], 2);
        expect(result).toEqual([1, 2, 3, 5]);
        expect(inserted).toBe(true);
      });

      it('does not insert duplicate', () => {
        const [result, inserted] = sortedInsertUnique([1, 2, 3], 2);
        expect(result).toEqual([1, 2, 3]);
        expect(inserted).toBe(false);
      });
    });

    describe('sortedRemove', () => {
      it('removes element', () => {
        const [result, removed] = sortedRemove([1, 2, 3, 4, 5], 3);
        expect(result).toEqual([1, 2, 4, 5]);
        expect(removed).toBe(true);
      });

      it('returns false for missing element', () => {
        const [result, removed] = sortedRemove([1, 2, 3], 5);
        expect(result).toEqual([1, 2, 3]);
        expect(removed).toBe(false);
      });
    });

    describe('sortedRemoveAll', () => {
      it('removes all occurrences', () => {
        expect(sortedRemoveAll([1, 2, 2, 2, 3], 2)).toEqual([1, 3]);
      });

      it('handles missing element', () => {
        expect(sortedRemoveAll([1, 2, 3], 5)).toEqual([1, 2, 3]);
      });
    });

    describe('sortedContains', () => {
      it('returns true for existing element', () => {
        expect(sortedContains([1, 2, 3, 4, 5], 3)).toBe(true);
      });

      it('returns false for missing element', () => {
        expect(sortedContains([1, 2, 3, 4, 5], 6)).toBe(false);
      });
    });

    describe('sortedUnique', () => {
      it('removes duplicates', () => {
        expect(sortedUnique([1, 1, 2, 2, 2, 3, 3])).toEqual([1, 2, 3]);
      });

      it('handles array without duplicates', () => {
        expect(sortedUnique([1, 2, 3])).toEqual([1, 2, 3]);
      });

      it('handles empty array', () => {
        expect(sortedUnique([])).toEqual([]);
      });
    });
  });

  describe('Set Operations', () => {
    const arr1 = [1, 2, 3, 4, 5];
    const arr2 = [3, 4, 5, 6, 7];

    describe('sortedMerge', () => {
      it('merges two sorted arrays', () => {
        expect(sortedMerge([1, 3, 5], [2, 4, 6])).toEqual([1, 2, 3, 4, 5, 6]);
      });

      it('handles duplicates', () => {
        expect(sortedMerge([1, 2, 3], [2, 3, 4])).toEqual([1, 2, 2, 3, 3, 4]);
      });
    });

    describe('sortedUnion', () => {
      it('returns union without duplicates', () => {
        expect(sortedUnion(arr1, arr2)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      });
    });

    describe('sortedIntersection', () => {
      it('returns intersection', () => {
        expect(sortedIntersection(arr1, arr2)).toEqual([3, 4, 5]);
      });

      it('returns empty for disjoint arrays', () => {
        expect(sortedIntersection([1, 2], [3, 4])).toEqual([]);
      });
    });

    describe('sortedDifference', () => {
      it('returns elements in first not in second', () => {
        expect(sortedDifference(arr1, arr2)).toEqual([1, 2]);
      });
    });

    describe('sortedSymmetricDifference', () => {
      it('returns elements in either but not both', () => {
        expect(sortedSymmetricDifference(arr1, arr2)).toEqual([1, 2, 6, 7]);
      });
    });

    describe('sortedIsSubset', () => {
      it('returns true for subset', () => {
        expect(sortedIsSubset([3, 4, 5], arr1)).toBe(true);
        expect(sortedIsSubset([], arr1)).toBe(true);
      });

      it('returns false for non-subset', () => {
        expect(sortedIsSubset([1, 6], arr1)).toBe(false);
      });
    });

    describe('sortedEquals', () => {
      it('returns true for equal arrays', () => {
        expect(sortedEquals([1, 2, 3], [1, 2, 3])).toBe(true);
      });

      it('returns false for different arrays', () => {
        expect(sortedEquals([1, 2, 3], [1, 2, 4])).toBe(false);
        expect(sortedEquals([1, 2], [1, 2, 3])).toBe(false);
      });
    });
  });

  describe('Range Queries', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    describe('sortedRange', () => {
      it('returns elements in range', () => {
        expect(sortedRange(arr, 3, 7)).toEqual([3, 4, 5, 6, 7]);
      });

      it('handles out of bounds', () => {
        expect(sortedRange(arr, -5, 3)).toEqual([1, 2, 3]);
        expect(sortedRange(arr, 8, 15)).toEqual([8, 9, 10]);
      });
    });

    describe('sortedRangeCount', () => {
      it('counts elements in range', () => {
        expect(sortedRangeCount(arr, 3, 7)).toBe(5);
      });
    });

    describe('sortedNearest', () => {
      it('finds nearest element', () => {
        expect(sortedNearest(arr, 5)).toBe(5);
        expect(sortedNearest(arr, 5.3)).toBe(5);
        expect(sortedNearest(arr, 5.7)).toBe(6);
      });

      it('handles boundaries', () => {
        expect(sortedNearest(arr, -10)).toBe(1);
        expect(sortedNearest(arr, 100)).toBe(10);
      });

      it('returns undefined for empty array', () => {
        expect(sortedNearest([], 5)).toBeUndefined();
      });
    });
  });

  describe('SortedArray Class', () => {
    it('creates sorted array from unsorted input', () => {
      const arr = createSortedArray([3, 1, 4, 1, 5, 9, 2, 6]);
      expect(arr.toArray()).toEqual([1, 1, 2, 3, 4, 5, 6, 9]);
    });

    it('supports add', () => {
      const arr = createSortedArray([1, 3, 5]);
      arr.add(2);
      expect(arr.toArray()).toEqual([1, 2, 3, 5]);
    });

    it('supports addUnique', () => {
      const arr = createSortedArray([1, 2, 3]);
      expect(arr.addUnique(4)).toBe(true);
      expect(arr.addUnique(2)).toBe(false);
      expect(arr.toArray()).toEqual([1, 2, 3, 4]);
    });

    it('supports remove', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5]);
      expect(arr.remove(3)).toBe(true);
      expect(arr.remove(10)).toBe(false);
      expect(arr.toArray()).toEqual([1, 2, 4, 5]);
    });

    it('supports has', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5]);
      expect(arr.has(3)).toBe(true);
      expect(arr.has(6)).toBe(false);
    });

    it('supports indexOf', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5]);
      expect(arr.indexOf(3)).toBe(2);
      expect(arr.indexOf(6)).toBe(-1);
    });

    it('supports union', () => {
      const arr1 = createSortedArray([1, 2, 3]);
      const arr2 = createSortedArray([2, 3, 4]);
      const union = arr1.union(arr2);
      expect(union.toArray()).toEqual([1, 2, 3, 4]);
    });

    it('supports intersection', () => {
      const arr1 = createSortedArray([1, 2, 3, 4]);
      const arr2 = createSortedArray([2, 3, 5]);
      const intersection = arr1.intersection(arr2);
      expect(intersection.toArray()).toEqual([2, 3]);
    });

    it('supports difference', () => {
      const arr1 = createSortedArray([1, 2, 3, 4]);
      const arr2 = createSortedArray([2, 3]);
      const diff = arr1.difference(arr2);
      expect(diff.toArray()).toEqual([1, 4]);
    });

    it('supports range', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(arr.range(3, 7)).toEqual([3, 4, 5, 6, 7]);
    });

    it('supports nearest', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5]);
      expect(arr.nearest(3.2)).toBe(3);
    });

    it('supports unique', () => {
      const arr = createSortedArray([1, 1, 2, 2, 3]);
      expect(arr.unique().toArray()).toEqual([1, 2, 3]);
    });

    it('supports first and last', () => {
      const arr = createSortedArray([1, 2, 3, 4, 5]);
      expect(arr.first()).toBe(1);
      expect(arr.last()).toBe(5);
    });

    it('supports iteration', () => {
      const arr = createSortedArray([3, 1, 2]);
      const items: number[] = [];
      for (const item of arr) {
        items.push(item);
      }
      expect(items).toEqual([1, 2, 3]);
    });

    it('supports clear', () => {
      const arr = createSortedArray([1, 2, 3]);
      arr.clear();
      expect(arr.length).toBe(0);
    });

    it('works with custom comparator', () => {
      const arr = createSortedArray([1, 5, 3, 2, 4], descending);
      expect(arr.toArray()).toEqual([5, 4, 3, 2, 1]);
    });
  });
});
