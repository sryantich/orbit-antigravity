/**
 * Deep object comparison and diffing utilities
 */

// ============================================
// Types
// ============================================

export type DiffType = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffResult {
  type: DiffType;
  path: string;
  oldValue?: unknown;
  newValue?: unknown;
}

export interface DiffOptions {
  /** Include unchanged values in diff */
  includeUnchanged?: boolean;
  /** Maximum depth to recurse (default: Infinity) */
  maxDepth?: number;
  /** Custom equality function */
  equals?: (a: unknown, b: unknown) => boolean;
  /** Paths to ignore */
  ignorePaths?: string[];
  /** Keys to ignore at any level */
  ignoreKeys?: string[];
}

// ============================================
// Deep Equality
// ============================================

/**
 * Check if two values are deeply equal
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  // Same reference or primitive equality
  if (a === b) return true;

  // Handle null/undefined
  if (a === null || b === null) return false;
  if (a === undefined || b === undefined) return false;

  // Type check
  if (typeof a !== typeof b) return false;

  // Handle Date
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  // Handle RegExp
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.toString() === b.toString();
  }

  // Handle Array
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => deepEqual(item, b[i]));
  }

  // Handle Map
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !deepEqual(value, b.get(key))) {
        return false;
      }
    }
    return true;
  }

  // Handle Set
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const value of a) {
      if (!b.has(value)) {
        // For objects in sets, do a deep comparison
        let found = false;
        for (const bValue of b) {
          if (deepEqual(value, bValue)) {
            found = true;
            break;
          }
        }
        if (!found) return false;
      }
    }
    return true;
  }

  // Handle plain objects
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    return keysA.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(b, key) &&
        deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
    );
  }

  return false;
}

/**
 * Check if two values are shallowly equal
 */
export function shallowEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;

  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if (a === null || b === null) return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => item === b[i]);
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  return keysA.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      (a as Record<string, unknown>)[key] === (b as Record<string, unknown>)[key]
  );
}

// ============================================
// Diff Operations
// ============================================

/**
 * Compute diff between two values
 */
export function diff(
  oldValue: unknown,
  newValue: unknown,
  options: DiffOptions = {}
): DiffResult[] {
  const {
    includeUnchanged = false,
    maxDepth = Infinity,
    equals = deepEqual,
    ignorePaths = [],
    ignoreKeys = [],
  } = options;

  const ignorePathSet = new Set(ignorePaths);
  const ignoreKeySet = new Set(ignoreKeys);
  const results: DiffResult[] = [];

  function shouldIgnore(path: string, key: string): boolean {
    return ignorePathSet.has(path) || ignoreKeySet.has(key);
  }

  function recurse(a: unknown, b: unknown, path: string, depth: number): void {
    // Check if path should be ignored
    const lastKey = path.split('.').pop() || '';
    if (shouldIgnore(path, lastKey)) {
      return;
    }

    // Max depth reached - treat as leaf
    if (depth >= maxDepth) {
      if (equals(a, b)) {
        if (includeUnchanged) {
          results.push({ type: 'unchanged', path, oldValue: a, newValue: b });
        }
      } else {
        results.push({ type: 'changed', path, oldValue: a, newValue: b });
      }
      return;
    }

    // Handle undefined/null
    if (a === undefined && b !== undefined) {
      results.push({ type: 'added', path, newValue: b });
      return;
    }
    if (a !== undefined && b === undefined) {
      results.push({ type: 'removed', path, oldValue: a });
      return;
    }

    // Both null or both undefined
    if (a === null && b === null) {
      if (includeUnchanged) {
        results.push({ type: 'unchanged', path, oldValue: a, newValue: b });
      }
      return;
    }
    if (a === null || b === null) {
      results.push({ type: 'changed', path, oldValue: a, newValue: b });
      return;
    }

    // Type changed
    if (typeof a !== typeof b) {
      results.push({ type: 'changed', path, oldValue: a, newValue: b });
      return;
    }

    // Handle arrays
    if (Array.isArray(a) && Array.isArray(b)) {
      const maxLen = Math.max(a.length, b.length);
      for (let i = 0; i < maxLen; i++) {
        const itemPath = path ? `${path}[${i}]` : `[${i}]`;
        if (i >= a.length) {
          results.push({ type: 'added', path: itemPath, newValue: b[i] });
        } else if (i >= b.length) {
          results.push({ type: 'removed', path: itemPath, oldValue: a[i] });
        } else {
          recurse(a[i], b[i], itemPath, depth + 1);
        }
      }
      return;
    }

    // One is array, other is not
    if (Array.isArray(a) !== Array.isArray(b)) {
      results.push({ type: 'changed', path, oldValue: a, newValue: b });
      return;
    }

    // Handle objects
    if (typeof a === 'object' && typeof b === 'object') {
      const keysA = new Set(Object.keys(a));
      const keysB = new Set(Object.keys(b));
      const allKeys = new Set([...keysA, ...keysB]);

      for (const key of allKeys) {
        const keyPath = path ? `${path}.${key}` : key;

        if (shouldIgnore(keyPath, key)) {
          continue;
        }

        if (!keysA.has(key)) {
          results.push({
            type: 'added',
            path: keyPath,
            newValue: (b as Record<string, unknown>)[key],
          });
        } else if (!keysB.has(key)) {
          results.push({
            type: 'removed',
            path: keyPath,
            oldValue: (a as Record<string, unknown>)[key],
          });
        } else {
          recurse(
            (a as Record<string, unknown>)[key],
            (b as Record<string, unknown>)[key],
            keyPath,
            depth + 1
          );
        }
      }
      return;
    }

    // Primitives
    if (equals(a, b)) {
      if (includeUnchanged) {
        results.push({ type: 'unchanged', path, oldValue: a, newValue: b });
      }
    } else {
      results.push({ type: 'changed', path, oldValue: a, newValue: b });
    }
  }

  recurse(oldValue, newValue, '', 0);
  return results;
}

/**
 * Get only changed paths
 */
export function getChanges(
  oldValue: unknown,
  newValue: unknown,
  options?: DiffOptions
): DiffResult[] {
  return diff(oldValue, newValue, options).filter((d) => d.type !== 'unchanged');
}

/**
 * Check if there are any differences
 */
export function hasDifferences(
  oldValue: unknown,
  newValue: unknown,
  options?: DiffOptions
): boolean {
  return getChanges(oldValue, newValue, options).length > 0;
}

/**
 * Get diff summary
 */
export function diffSummary(
  oldValue: unknown,
  newValue: unknown,
  options?: DiffOptions
): { added: number; removed: number; changed: number } {
  const changes = diff(oldValue, newValue, options);
  return {
    added: changes.filter((d) => d.type === 'added').length,
    removed: changes.filter((d) => d.type === 'removed').length,
    changed: changes.filter((d) => d.type === 'changed').length,
  };
}

// ============================================
// Apply Operations
// ============================================

/**
 * Apply diff to an object
 */
export function applyDiff<T>(target: T, diffs: DiffResult[]): T {
  let result = deepClone(target);

  for (const d of diffs) {
    if (d.type === 'unchanged') continue;

    if (d.path === '') {
      // Root level change
      result = d.newValue as T;
      continue;
    }

    const path = parsePath(d.path);
    const parentPath = path.slice(0, -1);
    const key = path[path.length - 1];

    let parent: unknown = result;
    for (const p of parentPath) {
      if (parent === null || parent === undefined) break;
      parent = (parent as Record<string, unknown>)[p];
    }

    if (parent !== null && parent !== undefined) {
      if (d.type === 'removed') {
        if (Array.isArray(parent)) {
          (parent as unknown[]).splice(parseInt(key, 10), 1);
        } else {
          delete (parent as Record<string, unknown>)[key];
        }
      } else {
        (parent as Record<string, unknown>)[key] = d.newValue;
      }
    }
  }

  return result;
}

/**
 * Reverse a diff (swap old and new values)
 */
export function reverseDiff(diffs: DiffResult[]): DiffResult[] {
  return diffs.map((d) => {
    if (d.type === 'added') {
      return { type: 'removed', path: d.path, oldValue: d.newValue };
    }
    if (d.type === 'removed') {
      return { type: 'added', path: d.path, newValue: d.oldValue };
    }
    return { type: d.type, path: d.path, oldValue: d.newValue, newValue: d.oldValue };
  });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Parse a path string into segments
 */
function parsePath(path: string): string[] {
  if (path === '') return [];

  const segments: string[] = [];
  let current = '';
  let inBracket = false;

  for (let i = 0; i < path.length; i++) {
    const char = path[i];

    if (char === '[' && !inBracket) {
      if (current) segments.push(current);
      current = '';
      inBracket = true;
    } else if (char === ']' && inBracket) {
      segments.push(current);
      current = '';
      inBracket = false;
    } else if (char === '.' && !inBracket) {
      if (current) segments.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  if (current) segments.push(current);
  return segments;
}

/**
 * Deep clone a value
 */
function deepClone<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(deepClone) as T;
  }

  if (value instanceof Date) {
    return new Date(value.getTime()) as T;
  }

  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags) as T;
  }

  if (value instanceof Map) {
    const result = new Map();
    for (const [k, v] of value) {
      result.set(k, deepClone(v));
    }
    return result as T;
  }

  if (value instanceof Set) {
    const result = new Set();
    for (const v of value) {
      result.add(deepClone(v));
    }
    return result as T;
  }

  const result: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    result[key] = deepClone((value as Record<string, unknown>)[key]);
  }
  return result as T;
}

/**
 * Format diff as human-readable string
 */
export function formatDiff(diffs: DiffResult[]): string {
  return diffs
    .map((d) => {
      const path = d.path || '(root)';
      switch (d.type) {
        case 'added':
          return `+ ${path}: ${JSON.stringify(d.newValue)}`;
        case 'removed':
          return `- ${path}: ${JSON.stringify(d.oldValue)}`;
        case 'changed':
          return `~ ${path}: ${JSON.stringify(d.oldValue)} → ${JSON.stringify(d.newValue)}`;
        case 'unchanged':
          return `  ${path}: ${JSON.stringify(d.newValue)}`;
      }
    })
    .join('\n');
}

/**
 * Filter diffs by type
 */
export function filterDiff(diffs: DiffResult[], types: DiffType[]): DiffResult[] {
  return diffs.filter((d) => types.includes(d.type));
}

/**
 * Filter diffs by path pattern
 */
export function filterDiffByPath(diffs: DiffResult[], pattern: RegExp | string): DiffResult[] {
  const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
  return diffs.filter((d) => regex.test(d.path));
}

/**
 * Get all paths that changed
 */
export function getChangedPaths(
  oldValue: unknown,
  newValue: unknown,
  options?: DiffOptions
): string[] {
  return getChanges(oldValue, newValue, options).map((d) => d.path);
}

/**
 * Check if a specific path changed
 */
export function hasPathChanged(
  oldValue: unknown,
  newValue: unknown,
  path: string,
  options?: DiffOptions
): boolean {
  const changes = getChanges(oldValue, newValue, options);
  return changes.some((d) => d.path === path || d.path.startsWith(`${path}.`));
}

// ============================================
// Object Merge with Conflict Detection
// ============================================

export interface MergeConflict {
  path: string;
  base: unknown;
  left: unknown;
  right: unknown;
}

/**
 * Three-way merge of objects
 * Returns merged result and any conflicts
 */
export function merge3Way<T>(
  base: T,
  left: T,
  right: T
): { result: T; conflicts: MergeConflict[] } {
  const leftDiff = diff(base, left);
  const rightDiff = diff(base, right);

  const conflicts: MergeConflict[] = [];
  const leftPaths = new Map(leftDiff.map((d) => [d.path, d]));
  const rightPaths = new Map(rightDiff.map((d) => [d.path, d]));

  // Find conflicts - paths changed in both
  for (const [path, leftChange] of leftPaths) {
    const rightChange = rightPaths.get(path);
    if (rightChange && !deepEqual(leftChange.newValue, rightChange.newValue)) {
      conflicts.push({
        path,
        base: leftChange.oldValue,
        left: leftChange.newValue,
        right: rightChange.newValue,
      });
    }
  }

  // Apply non-conflicting changes
  let result = deepClone(base);

  for (const change of leftDiff) {
    if (!conflicts.some((c) => c.path === change.path)) {
      result = applyDiff(result, [change]);
    }
  }

  for (const change of rightDiff) {
    if (!conflicts.some((c) => c.path === change.path) && !leftPaths.has(change.path)) {
      result = applyDiff(result, [change]);
    }
  }

  return { result, conflicts };
}
