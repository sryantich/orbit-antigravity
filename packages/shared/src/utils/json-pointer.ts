/**
 * JSON Pointer utilities (RFC 6901)
 * Safe nested object access and manipulation
 */

// ============================================
// Types
// ============================================

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonObject = { [key: string]: JsonValue };

export interface PatchOperation {
  op: 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';
  path: string;
  value?: JsonValue;
  from?: string;
}

// ============================================
// JSON Pointer Core (RFC 6901)
// ============================================

/**
 * Escape a reference token for JSON Pointer
 */
export function escapeToken(token: string): string {
  return token.replace(/~/g, '~0').replace(/\//g, '~1');
}

/**
 * Unescape a reference token from JSON Pointer
 */
export function unescapeToken(token: string): string {
  return token.replace(/~1/g, '/').replace(/~0/g, '~');
}

/**
 * Parse a JSON Pointer string into tokens
 */
export function parsePointer(pointer: string): string[] {
  if (pointer === '') return [];
  if (!pointer.startsWith('/')) {
    throw new Error(`Invalid JSON Pointer: "${pointer}" - must start with /`);
  }

  return pointer.slice(1).split('/').map(unescapeToken);
}

/**
 * Compile tokens into a JSON Pointer string
 */
export function compilePointer(tokens: string[]): string {
  if (tokens.length === 0) return '';
  return '/' + tokens.map(escapeToken).join('/');
}

/**
 * Get value at JSON Pointer path
 */
export function getPointer<T = JsonValue>(obj: unknown, pointer: string): T | undefined {
  if (pointer === '') return obj as T;

  const tokens = parsePointer(pointer);
  let current: unknown = obj;

  for (const token of tokens) {
    if (current === null || current === undefined) {
      return undefined;
    }

    if (Array.isArray(current)) {
      const index = token === '-' ? current.length : parseInt(token, 10);
      if (isNaN(index) || index < 0 || index >= current.length) {
        return undefined;
      }
      current = current[index];
    } else if (typeof current === 'object') {
      current = (current as Record<string, unknown>)[token];
    } else {
      return undefined;
    }
  }

  return current as T;
}

/**
 * Check if pointer path exists
 */
export function hasPointer(obj: unknown, pointer: string): boolean {
  if (pointer === '') return true;

  const tokens = parsePointer(pointer);
  let current: unknown = obj;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (current === null || current === undefined) {
      return false;
    }

    if (Array.isArray(current)) {
      const index = token === '-' ? current.length : parseInt(token, 10);
      if (isNaN(index) || index < 0 || index >= current.length) {
        return false;
      }
      current = current[index];
    } else if (typeof current === 'object') {
      if (!(token in (current as object))) {
        return false;
      }
      current = (current as Record<string, unknown>)[token];
    } else {
      return false;
    }
  }

  return true;
}

/**
 * Set value at JSON Pointer path (immutable)
 */
export function setPointer<T extends JsonValue>(obj: T, pointer: string, value: JsonValue): T {
  if (pointer === '') return value as T;

  const tokens = parsePointer(pointer);
  return setAtPath(obj, tokens, value) as T;
}

/**
 * Remove value at JSON Pointer path (immutable)
 */
export function removePointer<T extends JsonValue>(obj: T, pointer: string): T {
  if (pointer === '') {
    throw new Error('Cannot remove root element');
  }

  const tokens = parsePointer(pointer);
  const parentTokens = tokens.slice(0, -1);
  const lastToken = tokens[tokens.length - 1];

  const parent = getPointer(obj, compilePointer(parentTokens));

  if (parent === undefined) {
    return obj;
  }

  if (Array.isArray(parent)) {
    const index = parseInt(lastToken, 10);
    const newArray = [...parent];
    newArray.splice(index, 1);
    return setAtPath(obj, parentTokens, newArray) as T;
  } else if (typeof parent === 'object' && parent !== null) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [lastToken]: _removed, ...rest } = parent as Record<string, unknown>;
    return setAtPath(obj, parentTokens, rest as JsonValue) as T;
  }

  return obj;
}

// ============================================
// Dot Notation Path Access
// ============================================

/**
 * Parse a dot-notation path into tokens
 * Supports bracket notation for array access: "a.b[0].c"
 */
export function parseDotPath(path: string): string[] {
  if (path === '') return [];

  const tokens: string[] = [];
  let current = '';
  let inBracket = false;

  for (let i = 0; i < path.length; i++) {
    const char = path[i];

    if (char === '[' && !inBracket) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      inBracket = true;
    } else if (char === ']' && inBracket) {
      tokens.push(current);
      current = '';
      inBracket = false;
    } else if (char === '.' && !inBracket) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }

  if (current) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Get value using dot notation path
 */
export function getPath<T = unknown>(obj: unknown, path: string): T | undefined {
  if (path === '') return obj as T;

  const tokens = parseDotPath(path);
  let current: unknown = obj;

  for (const token of tokens) {
    if (current === null || current === undefined) {
      return undefined;
    }

    if (Array.isArray(current)) {
      const index = parseInt(token, 10);
      if (isNaN(index)) {
        return undefined;
      }
      current = current[index];
    } else if (typeof current === 'object') {
      current = (current as Record<string, unknown>)[token];
    } else {
      return undefined;
    }
  }

  return current as T;
}

/**
 * Get value with default fallback
 */
export function getPathOr<T>(obj: unknown, path: string, defaultValue: T): T {
  const value = getPath<T>(obj, path);
  return value !== undefined ? value : defaultValue;
}

/**
 * Set value using dot notation path (immutable)
 */
export function setPath<T>(obj: T, path: string, value: unknown): T {
  if (path === '') return value as T;

  const tokens = parseDotPath(path);
  return setAtPath(obj, tokens, value) as T;
}

/**
 * Update value using dot notation path (immutable)
 */
export function updatePath<T, V>(obj: T, path: string, updater: (current: V | undefined) => V): T {
  const current = getPath<V>(obj, path);
  return setPath(obj, path, updater(current));
}

/**
 * Remove value using dot notation path (immutable)
 */
export function removePath<T>(obj: T, path: string): T {
  if (path === '') {
    throw new Error('Cannot remove root element');
  }

  const tokens = parseDotPath(path);
  const parentTokens = tokens.slice(0, -1);
  const lastToken = tokens[tokens.length - 1];

  const parent = parentTokens.length === 0 ? obj : getPath(obj, parentTokens.join('.'));

  if (parent === undefined || parent === null) {
    return obj;
  }

  if (Array.isArray(parent)) {
    const index = parseInt(lastToken, 10);
    if (!isNaN(index) && index >= 0 && index < parent.length) {
      const newArray = [...parent];
      newArray.splice(index, 1);
      if (parentTokens.length === 0) {
        return newArray as unknown as T;
      }
      return setAtPath(obj, parentTokens, newArray) as T;
    }
  } else if (typeof parent === 'object') {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [lastToken]: _removed, ...rest } = parent as Record<string, unknown>;
    if (parentTokens.length === 0) {
      return rest as T;
    }
    return setAtPath(obj, parentTokens, rest) as T;
  }

  return obj;
}

/**
 * Check if path exists
 */
export function hasPath(obj: unknown, path: string): boolean {
  if (path === '') return true;

  const tokens = parseDotPath(path);
  let current: unknown = obj;

  for (const token of tokens) {
    if (current === null || current === undefined) {
      return false;
    }

    if (Array.isArray(current)) {
      const index = parseInt(token, 10);
      if (isNaN(index) || index < 0 || index >= current.length) {
        return false;
      }
      current = current[index];
    } else if (typeof current === 'object') {
      if (!(token in (current as object))) {
        return false;
      }
      current = (current as Record<string, unknown>)[token];
    } else {
      return false;
    }
  }

  return true;
}

// ============================================
// Flattening & Unflattening
// ============================================

/**
 * Flatten nested object to dot-notation paths
 */
export function flatten(
  obj: Record<string, unknown>,
  options: { delimiter?: string; maxDepth?: number } = {}
): Record<string, unknown> {
  const { delimiter = '.', maxDepth = Infinity } = options;
  const result: Record<string, unknown> = {};

  function recurse(current: unknown, path: string, depth: number): void {
    if (depth >= maxDepth) {
      result[path] = current;
      return;
    }

    if (Array.isArray(current)) {
      if (current.length === 0) {
        result[path] = current;
      } else {
        for (let i = 0; i < current.length; i++) {
          const newPath = path ? `${path}[${i}]` : `[${i}]`;
          recurse(current[i], newPath, depth + 1);
        }
      }
    } else if (current !== null && typeof current === 'object') {
      const keys = Object.keys(current);
      if (keys.length === 0) {
        result[path] = current;
      } else {
        for (const key of keys) {
          const newPath = path ? `${path}${delimiter}${key}` : key;
          recurse((current as Record<string, unknown>)[key], newPath, depth + 1);
        }
      }
    } else {
      result[path] = current;
    }
  }

  recurse(obj, '', 0);
  return result;
}

/**
 * Unflatten dot-notation paths to nested object
 */
export function unflatten(
  obj: Record<string, unknown>,
  options: { delimiter?: string } = {}
): Record<string, unknown> {
  const { delimiter = '.' } = options;
  const result: Record<string, unknown> = {};

  for (const [path, value] of Object.entries(obj)) {
    const tokens = parseDotPath(path.replace(new RegExp(`\\${delimiter}`, 'g'), '.'));

    let current: Record<string, unknown> = result;

    for (let i = 0; i < tokens.length - 1; i++) {
      const token = tokens[i];
      const nextToken = tokens[i + 1];
      const isNextArray = /^\d+$/.test(nextToken);

      if (!(token in current)) {
        current[token] = isNextArray ? [] : {};
      }
      current = current[token] as Record<string, unknown>;
    }

    const lastToken = tokens[tokens.length - 1];
    current[lastToken] = value;
  }

  return result;
}

// ============================================
// JSON Patch Operations (RFC 6902 subset)
// ============================================

/**
 * Apply a single patch operation
 */
export function applyPatch<T extends JsonValue>(obj: T, operation: PatchOperation): T {
  switch (operation.op) {
    case 'add':
      return setPointer(obj, operation.path, operation.value!);

    case 'remove':
      return removePointer(obj, operation.path);

    case 'replace':
      if (!hasPointer(obj, operation.path)) {
        throw new Error(`Path does not exist: ${operation.path}`);
      }
      return setPointer(obj, operation.path, operation.value!);

    case 'move': {
      if (!operation.from) {
        throw new Error('Move operation requires "from" field');
      }
      const value = getPointer(obj, operation.from);
      if (value === undefined) {
        throw new Error(`Source path does not exist: ${operation.from}`);
      }
      const removed = removePointer(obj, operation.from);
      return setPointer(removed, operation.path, value);
    }

    case 'copy': {
      if (!operation.from) {
        throw new Error('Copy operation requires "from" field');
      }
      const value = getPointer(obj, operation.from);
      if (value === undefined) {
        throw new Error(`Source path does not exist: ${operation.from}`);
      }
      return setPointer(obj, operation.path, value);
    }

    case 'test': {
      const current = getPointer(obj, operation.path);
      if (!deepEqual(current, operation.value)) {
        throw new Error(`Test failed at ${operation.path}`);
      }
      return obj;
    }

    default:
      throw new Error(`Unknown operation: ${(operation as PatchOperation).op}`);
  }
}

/**
 * Apply multiple patch operations
 */
export function applyPatches<T extends JsonValue>(obj: T, operations: PatchOperation[]): T {
  return operations.reduce((current, op) => applyPatch(current, op), obj);
}

/**
 * Create patch operations from old to new value
 */
export function createPatch(
  oldObj: JsonValue,
  newObj: JsonValue,
  basePath: string = ''
): PatchOperation[] {
  const operations: PatchOperation[] = [];

  if (oldObj === newObj) {
    return operations;
  }

  if (
    typeof oldObj !== typeof newObj ||
    (oldObj === null) !== (newObj === null) ||
    Array.isArray(oldObj) !== Array.isArray(newObj)
  ) {
    operations.push({ op: 'replace', path: basePath || '/', value: newObj });
    return operations;
  }

  if (Array.isArray(oldObj) && Array.isArray(newObj)) {
    const maxLength = Math.max(oldObj.length, newObj.length);

    for (let i = 0; i < maxLength; i++) {
      const path = basePath ? `${basePath}/${i}` : `/${i}`;

      if (i >= oldObj.length) {
        operations.push({ op: 'add', path, value: newObj[i] });
      } else if (i >= newObj.length) {
        operations.push({ op: 'remove', path });
      } else {
        operations.push(...createPatch(oldObj[i], newObj[i], path));
      }
    }
  } else if (typeof oldObj === 'object' && oldObj !== null) {
    const oldKeys = new Set(Object.keys(oldObj as object));
    const newKeys = new Set(Object.keys(newObj as object));

    // Removed keys
    for (const key of oldKeys) {
      if (!newKeys.has(key)) {
        const path = basePath ? `${basePath}/${escapeToken(key)}` : `/${escapeToken(key)}`;
        operations.push({ op: 'remove', path });
      }
    }

    // Added or changed keys
    for (const key of newKeys) {
      const path = basePath ? `${basePath}/${escapeToken(key)}` : `/${escapeToken(key)}`;

      if (!oldKeys.has(key)) {
        operations.push({
          op: 'add',
          path,
          value: (newObj as JsonObject)[key],
        });
      } else {
        operations.push(
          ...createPatch((oldObj as JsonObject)[key], (newObj as JsonObject)[key], path)
        );
      }
    }
  } else if (oldObj !== newObj) {
    operations.push({ op: 'replace', path: basePath || '/', value: newObj });
  }

  return operations;
}

// ============================================
// Helper Functions
// ============================================

/**
 * Internal: Set value at path using tokens
 */
function setAtPath(obj: unknown, tokens: string[], value: unknown): unknown {
  if (tokens.length === 0) {
    return value;
  }

  const [first, ...rest] = tokens;

  if (Array.isArray(obj)) {
    const index = first === '-' ? obj.length : parseInt(first, 10);
    const newArray = [...obj];

    if (rest.length === 0) {
      if (first === '-') {
        newArray.push(value);
      } else {
        newArray[index] = value;
      }
    } else {
      newArray[index] = setAtPath(obj[index], rest, value);
    }

    return newArray;
  }

  if (typeof obj === 'object' && obj !== null) {
    const newObj = { ...(obj as Record<string, unknown>) };

    if (rest.length === 0) {
      newObj[first] = value;
    } else {
      const nextIsArray = rest.length > 0 && /^\d+$/.test(rest[0]);
      const currentValue = newObj[first] ?? (nextIsArray ? [] : {});
      newObj[first] = setAtPath(currentValue, rest, value);
    }

    return newObj;
  }

  // Create new structure
  const isArrayIndex = /^\d+$/.test(first) || first === '-';

  if (isArrayIndex) {
    const index = first === '-' ? 0 : parseInt(first, 10);
    const newArray: unknown[] = [];

    if (rest.length === 0) {
      newArray[index] = value;
    } else {
      newArray[index] = setAtPath(undefined, rest, value);
    }

    return newArray;
  }

  const newObj: Record<string, unknown> = {};

  if (rest.length === 0) {
    newObj[first] = value;
  } else {
    newObj[first] = setAtPath(undefined, rest, value);
  }

  return newObj;
}

/**
 * Deep equality check for JSON values
 */
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a !== typeof b) return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => deepEqual(item, b[i]));
  }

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

// ============================================
// Path Utilities
// ============================================

/**
 * Get all paths in an object
 */
export function getAllPaths(obj: unknown, prefix: string = ''): string[] {
  const paths: string[] = [];

  if (obj === null || typeof obj !== 'object') {
    return prefix ? [prefix] : [];
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0 && prefix) {
      paths.push(prefix);
    }
    for (let i = 0; i < obj.length; i++) {
      const path = prefix ? `${prefix}/${i}` : `/${i}`;
      paths.push(...getAllPaths(obj[i], path));
    }
  } else {
    const keys = Object.keys(obj);
    if (keys.length === 0 && prefix) {
      paths.push(prefix);
    }
    for (const key of keys) {
      const escapedKey = escapeToken(key);
      const path = prefix ? `${prefix}/${escapedKey}` : `/${escapedKey}`;
      paths.push(...getAllPaths((obj as Record<string, unknown>)[key], path));
    }
  }

  return paths;
}

/**
 * Get parent pointer
 */
export function getParentPointer(pointer: string): string {
  if (pointer === '' || pointer === '/') {
    return '';
  }
  const lastSlash = pointer.lastIndexOf('/');
  return pointer.slice(0, lastSlash) || '';
}

/**
 * Get the last token of a pointer
 */
export function getLastToken(pointer: string): string {
  if (pointer === '' || pointer === '/') {
    return '';
  }
  const tokens = parsePointer(pointer);
  return tokens[tokens.length - 1];
}

/**
 * Join pointer segments
 */
export function joinPointers(...pointers: string[]): string {
  const tokens: string[] = [];

  for (const pointer of pointers) {
    if (pointer === '') continue;
    tokens.push(...parsePointer(pointer));
  }

  return compilePointer(tokens);
}

/**
 * Check if pointer is a child of another
 */
export function isChildPointer(parent: string, child: string): boolean {
  if (parent === '') return child !== '';
  return child.startsWith(parent + '/');
}
