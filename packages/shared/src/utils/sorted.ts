/**
 * Binary search and sorted array utilities
 */

// ============================================
// Types
// ============================================

export type Comparator<T> = (a: T, b: T) => number;
export type KeyExtractor<T, K> = (item: T) => K;

// ============================================
// Default Comparators
// ============================================

/**
 * Default ascending comparator for numbers
 */
export function ascending(a: number, b: number): number {
  return a - b;
}

/**
 * Default descending comparator for numbers
 */
export function descending(a: number, b: number): number {
  return b - a;
}

/**
 * String comparator (case-sensitive)
 */
export function stringAscending(a: string, b: string): number {
  return a.localeCompare(b);
}

/**
 * String comparator (case-insensitive)
 */
export function stringAscendingIgnoreCase(a: string, b: string): number {
  return a.toLowerCase().localeCompare(b.toLowerCase());
}

/**
 * Create a comparator from a key extractor
 */
export function compareBy<T, K>(
  extractor: KeyExtractor<T, K>,
  comparator: Comparator<K> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): Comparator<T> {
  return (a, b) => comparator(extractor(a), extractor(b));
}

/**
 * Reverse a comparator
 */
export function reverseComparator<T>(comparator: Comparator<T>): Comparator<T> {
  return (a, b) => comparator(b, a);
}

/**
 * Chain multiple comparators
 */
export function chainComparators<T>(...comparators: Comparator<T>[]): Comparator<T> {
  return (a, b) => {
    for (const cmp of comparators) {
      const result = cmp(a, b);
      if (result !== 0) return result;
    }
    return 0;
  };
}

// ============================================
// Binary Search
// ============================================

/**
 * Binary search for an element
 * Returns the index if found, or -1 if not found
 */
export function binarySearch<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const cmp = comparator(arr[mid], target);

    if (cmp === 0) {
      return mid;
    } else if (cmp < 0) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}

/**
 * Binary search by key
 */
export function binarySearchBy<T, K>(
  arr: readonly T[],
  targetKey: K,
  keyExtractor: KeyExtractor<T, K>,
  comparator: Comparator<K> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const cmp = comparator(keyExtractor(arr[mid]), targetKey);

    if (cmp === 0) {
      return mid;
    } else if (cmp < 0) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}

/**
 * Find lower bound (first element not less than target)
 * Returns the index where target should be inserted to maintain order
 */
export function lowerBound<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  let left = 0;
  let right = arr.length;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (comparator(arr[mid], target) < 0) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return left;
}

/**
 * Find upper bound (first element greater than target)
 */
export function upperBound<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  let left = 0;
  let right = arr.length;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (comparator(arr[mid], target) <= 0) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return left;
}

/**
 * Find equal range (indices of all elements equal to target)
 */
export function equalRange<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): [number, number] {
  return [lowerBound(arr, target, comparator), upperBound(arr, target, comparator)];
}

/**
 * Count elements equal to target
 */
export function countEqual<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  const [lower, upper] = equalRange(arr, target, comparator);
  return upper - lower;
}

// ============================================
// Sorted Array Operations
// ============================================

/**
 * Check if array is sorted
 */
export function isSorted<T>(
  arr: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (comparator(arr[i - 1], arr[i]) > 0) {
      return false;
    }
  }
  return true;
}

/**
 * Check if array is strictly sorted (no duplicates)
 */
export function isStrictlySorted<T>(
  arr: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (comparator(arr[i - 1], arr[i]) >= 0) {
      return false;
    }
  }
  return true;
}

/**
 * Insert element into sorted array maintaining order
 * Returns new array
 */
export function sortedInsert<T>(
  arr: readonly T[],
  element: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const index = lowerBound(arr, element, comparator);
  const result = [...arr];
  result.splice(index, 0, element);
  return result;
}

/**
 * Insert element into sorted array, avoiding duplicates
 * Returns new array and whether element was inserted
 */
export function sortedInsertUnique<T>(
  arr: readonly T[],
  element: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): [T[], boolean] {
  const index = lowerBound(arr, element, comparator);

  if (index < arr.length && comparator(arr[index], element) === 0) {
    return [[...arr], false];
  }

  const result = [...arr];
  result.splice(index, 0, element);
  return [result, true];
}

/**
 * Remove element from sorted array
 * Returns new array and whether element was removed
 */
export function sortedRemove<T>(
  arr: readonly T[],
  element: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): [T[], boolean] {
  const index = binarySearch(arr, element, comparator);

  if (index === -1) {
    return [[...arr], false];
  }

  const result = [...arr];
  result.splice(index, 1);
  return [result, true];
}

/**
 * Remove all occurrences of element from sorted array
 */
export function sortedRemoveAll<T>(
  arr: readonly T[],
  element: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const [lower, upper] = equalRange(arr, element, comparator);

  if (lower === upper) {
    return [...arr];
  }

  const result = [...arr];
  result.splice(lower, upper - lower);
  return result;
}

/**
 * Check if sorted array contains element
 */
export function sortedContains<T>(
  arr: readonly T[],
  element: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): boolean {
  return binarySearch(arr, element, comparator) !== -1;
}

/**
 * Get unique elements from sorted array
 */
export function sortedUnique<T>(
  arr: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  if (arr.length === 0) return [];

  const result: T[] = [arr[0]];

  for (let i = 1; i < arr.length; i++) {
    if (comparator(arr[i - 1], arr[i]) !== 0) {
      result.push(arr[i]);
    }
  }

  return result;
}

// ============================================
// Set Operations on Sorted Arrays
// ============================================

/**
 * Merge two sorted arrays
 */
export function sortedMerge<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    if (comparator(arr1[i], arr2[j]) <= 0) {
      result.push(arr1[i++]);
    } else {
      result.push(arr2[j++]);
    }
  }

  while (i < arr1.length) {
    result.push(arr1[i++]);
  }

  while (j < arr2.length) {
    result.push(arr2[j++]);
  }

  return result;
}

/**
 * Union of two sorted arrays (no duplicates)
 */
export function sortedUnion<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    const cmp = comparator(arr1[i], arr2[j]);

    if (cmp < 0) {
      result.push(arr1[i++]);
    } else if (cmp > 0) {
      result.push(arr2[j++]);
    } else {
      result.push(arr1[i++]);
      j++;
    }
  }

  while (i < arr1.length) {
    result.push(arr1[i++]);
  }

  while (j < arr2.length) {
    result.push(arr2[j++]);
  }

  return result;
}

/**
 * Intersection of two sorted arrays
 */
export function sortedIntersection<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    const cmp = comparator(arr1[i], arr2[j]);

    if (cmp < 0) {
      i++;
    } else if (cmp > 0) {
      j++;
    } else {
      result.push(arr1[i++]);
      j++;
    }
  }

  return result;
}

/**
 * Difference of two sorted arrays (elements in arr1 not in arr2)
 */
export function sortedDifference<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    const cmp = comparator(arr1[i], arr2[j]);

    if (cmp < 0) {
      result.push(arr1[i++]);
    } else if (cmp > 0) {
      j++;
    } else {
      i++;
      j++;
    }
  }

  while (i < arr1.length) {
    result.push(arr1[i++]);
  }

  return result;
}

/**
 * Symmetric difference of two sorted arrays
 */
export function sortedSymmetricDifference<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    const cmp = comparator(arr1[i], arr2[j]);

    if (cmp < 0) {
      result.push(arr1[i++]);
    } else if (cmp > 0) {
      result.push(arr2[j++]);
    } else {
      i++;
      j++;
    }
  }

  while (i < arr1.length) {
    result.push(arr1[i++]);
  }

  while (j < arr2.length) {
    result.push(arr2[j++]);
  }

  return result;
}

/**
 * Check if arr1 is subset of arr2
 */
export function sortedIsSubset<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): boolean {
  let i = 0;
  let j = 0;

  while (i < arr1.length && j < arr2.length) {
    const cmp = comparator(arr1[i], arr2[j]);

    if (cmp < 0) {
      return false;
    } else if (cmp > 0) {
      j++;
    } else {
      i++;
      j++;
    }
  }

  return i === arr1.length;
}

/**
 * Check if two sorted arrays are equal
 */
export function sortedEquals<T>(
  arr1: readonly T[],
  arr2: readonly T[],
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): boolean {
  if (arr1.length !== arr2.length) {
    return false;
  }

  for (let i = 0; i < arr1.length; i++) {
    if (comparator(arr1[i], arr2[i]) !== 0) {
      return false;
    }
  }

  return true;
}

// ============================================
// Range Queries
// ============================================

/**
 * Get elements in range [min, max]
 */
export function sortedRange<T>(
  arr: readonly T[],
  min: T,
  max: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const lower = lowerBound(arr, min, comparator);
  const upper = upperBound(arr, max, comparator);
  return arr.slice(lower, upper);
}

/**
 * Count elements in range [min, max]
 */
export function sortedRangeCount<T>(
  arr: readonly T[],
  min: T,
  max: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): number {
  const lower = lowerBound(arr, min, comparator);
  const upper = upperBound(arr, max, comparator);
  return upper - lower;
}

/**
 * Find nearest element to target
 */
export function sortedNearest<T>(
  arr: readonly T[],
  target: T,
  comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  distance: (a: T, b: T) => number = (a, b) => Math.abs(Number(a) - Number(b))
): T | undefined {
  if (arr.length === 0) return undefined;

  const index = lowerBound(arr, target, comparator);

  if (index === 0) return arr[0];
  if (index === arr.length) return arr[arr.length - 1];

  const distLower = distance(arr[index - 1], target);
  const distUpper = distance(arr[index], target);

  return distLower <= distUpper ? arr[index - 1] : arr[index];
}

// ============================================
// Sorted Array Class
// ============================================

/**
 * A wrapper class for sorted array operations
 */
export class SortedArray<T> {
  private _items: T[];
  private _comparator: Comparator<T>;

  constructor(items: T[] = [], comparator: Comparator<T> = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {
    this._comparator = comparator;
    this._items = [...items].sort(comparator);
  }

  get length(): number {
    return this._items.length;
  }

  get items(): readonly T[] {
    return this._items;
  }

  toArray(): T[] {
    return [...this._items];
  }

  has(element: T): boolean {
    return sortedContains(this._items, element, this._comparator);
  }

  indexOf(element: T): number {
    return binarySearch(this._items, element, this._comparator);
  }

  add(element: T): this {
    this._items = sortedInsert(this._items, element, this._comparator);
    return this;
  }

  addUnique(element: T): boolean {
    const [items, inserted] = sortedInsertUnique(this._items, element, this._comparator);
    this._items = items;
    return inserted;
  }

  remove(element: T): boolean {
    const [items, removed] = sortedRemove(this._items, element, this._comparator);
    this._items = items;
    return removed;
  }

  removeAll(element: T): this {
    this._items = sortedRemoveAll(this._items, element, this._comparator);
    return this;
  }

  union(other: SortedArray<T>): SortedArray<T> {
    return new SortedArray(
      sortedUnion(this._items, other._items, this._comparator),
      this._comparator
    );
  }

  intersection(other: SortedArray<T>): SortedArray<T> {
    return new SortedArray(
      sortedIntersection(this._items, other._items, this._comparator),
      this._comparator
    );
  }

  difference(other: SortedArray<T>): SortedArray<T> {
    return new SortedArray(
      sortedDifference(this._items, other._items, this._comparator),
      this._comparator
    );
  }

  range(min: T, max: T): T[] {
    return sortedRange(this._items, min, max, this._comparator);
  }

  nearest(target: T): T | undefined {
    return sortedNearest(this._items, target, this._comparator);
  }

  unique(): SortedArray<T> {
    return new SortedArray(sortedUnique(this._items, this._comparator), this._comparator);
  }

  clear(): this {
    this._items = [];
    return this;
  }

  first(): T | undefined {
    return this._items[0];
  }

  last(): T | undefined {
    return this._items[this._items.length - 1];
  }

  [Symbol.iterator](): Iterator<T> {
    return this._items[Symbol.iterator]();
  }
}

/**
 * Create a sorted array
 */
export function createSortedArray<T>(items: T[] = [], comparator?: Comparator<T>): SortedArray<T> {
  return new SortedArray(items, comparator);
}
