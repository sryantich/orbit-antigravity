import { describe, it, expect } from 'vitest';
import {
  escapeToken,
  unescapeToken,
  parsePointer,
  compilePointer,
  getPointer,
  hasPointer,
  setPointer,
  removePointer,
  parseDotPath,
  getPath,
  getPathOr,
  setPath,
  updatePath,
  removePath,
  hasPath,
  flatten,
  unflatten,
  applyPatch,
  applyPatches,
  createPatch,
  getAllPaths,
  getParentPointer,
  getLastToken,
  joinPointers,
  isChildPointer,
  type PatchOperation,
} from './json-pointer';

describe('JSON Pointer Utilities', () => {
  describe('Token Escaping', () => {
    describe('escapeToken', () => {
      it('escapes tilde', () => {
        expect(escapeToken('a~b')).toBe('a~0b');
      });

      it('escapes slash', () => {
        expect(escapeToken('a/b')).toBe('a~1b');
      });

      it('escapes both', () => {
        expect(escapeToken('a~b/c')).toBe('a~0b~1c');
      });

      it('handles no special chars', () => {
        expect(escapeToken('abc')).toBe('abc');
      });
    });

    describe('unescapeToken', () => {
      it('unescapes tilde', () => {
        expect(unescapeToken('a~0b')).toBe('a~b');
      });

      it('unescapes slash', () => {
        expect(unescapeToken('a~1b')).toBe('a/b');
      });

      it('unescapes both in correct order', () => {
        expect(unescapeToken('a~0b~1c')).toBe('a~b/c');
      });
    });
  });

  describe('Pointer Parsing', () => {
    describe('parsePointer', () => {
      it('parses empty pointer', () => {
        expect(parsePointer('')).toEqual([]);
      });

      it('parses root level property', () => {
        expect(parsePointer('/foo')).toEqual(['foo']);
      });

      it('parses nested properties', () => {
        expect(parsePointer('/foo/bar/baz')).toEqual(['foo', 'bar', 'baz']);
      });

      it('parses array indices', () => {
        expect(parsePointer('/foo/0/bar')).toEqual(['foo', '0', 'bar']);
      });

      it('handles escaped characters', () => {
        expect(parsePointer('/a~0b/c~1d')).toEqual(['a~b', 'c/d']);
      });

      it('throws for invalid pointer', () => {
        expect(() => parsePointer('foo')).toThrow('must start with /');
      });
    });

    describe('compilePointer', () => {
      it('compiles empty tokens', () => {
        expect(compilePointer([])).toBe('');
      });

      it('compiles single token', () => {
        expect(compilePointer(['foo'])).toBe('/foo');
      });

      it('compiles multiple tokens', () => {
        expect(compilePointer(['foo', 'bar', 'baz'])).toBe('/foo/bar/baz');
      });

      it('escapes special characters', () => {
        expect(compilePointer(['a~b', 'c/d'])).toBe('/a~0b/c~1d');
      });
    });
  });

  describe('Pointer Operations', () => {
    const testObj = {
      foo: 'bar',
      nested: {
        value: 42,
        deep: {
          item: true,
        },
      },
      array: [1, 2, { three: 3 }],
    };

    describe('getPointer', () => {
      it('gets root', () => {
        expect(getPointer(testObj, '')).toEqual(testObj);
      });

      it('gets top level property', () => {
        expect(getPointer(testObj, '/foo')).toBe('bar');
      });

      it('gets nested property', () => {
        expect(getPointer(testObj, '/nested/value')).toBe(42);
        expect(getPointer(testObj, '/nested/deep/item')).toBe(true);
      });

      it('gets array element', () => {
        expect(getPointer(testObj, '/array/0')).toBe(1);
        expect(getPointer(testObj, '/array/2/three')).toBe(3);
      });

      it('returns undefined for missing path', () => {
        expect(getPointer(testObj, '/missing')).toBeUndefined();
        expect(getPointer(testObj, '/nested/missing')).toBeUndefined();
      });

      it('returns undefined for invalid array index', () => {
        expect(getPointer(testObj, '/array/10')).toBeUndefined();
        expect(getPointer(testObj, '/array/-1')).toBeUndefined();
      });
    });

    describe('hasPointer', () => {
      it('returns true for existing paths', () => {
        expect(hasPointer(testObj, '')).toBe(true);
        expect(hasPointer(testObj, '/foo')).toBe(true);
        expect(hasPointer(testObj, '/nested/value')).toBe(true);
        expect(hasPointer(testObj, '/array/0')).toBe(true);
      });

      it('returns false for missing paths', () => {
        expect(hasPointer(testObj, '/missing')).toBe(false);
        expect(hasPointer(testObj, '/nested/missing')).toBe(false);
        expect(hasPointer(testObj, '/array/10')).toBe(false);
      });
    });

    describe('setPointer', () => {
      it('sets root value', () => {
        const result = setPointer({ a: 1 }, '', { b: 2 });
        expect(result).toEqual({ b: 2 });
      });

      it('sets top level property', () => {
        const result = setPointer({ a: 1 }, '/b', 2);
        expect(result).toEqual({ a: 1, b: 2 });
      });

      it('sets nested property', () => {
        const result = setPointer({ a: { b: 1 } }, '/a/c', 2);
        expect(result).toEqual({ a: { b: 1, c: 2 } });
      });

      it('sets array element', () => {
        const result = setPointer({ arr: [1, 2, 3] }, '/arr/1', 99);
        expect(result).toEqual({ arr: [1, 99, 3] });
      });

      it('appends to array with -', () => {
        const result = setPointer({ arr: [1, 2] }, '/arr/-', 3);
        expect(result).toEqual({ arr: [1, 2, 3] });
      });

      it('creates nested structure', () => {
        const result = setPointer({}, '/a/b/c', 1);
        expect(result).toEqual({ a: { b: { c: 1 } } });
      });

      it('is immutable', () => {
        const original = { a: 1 };
        const result = setPointer(original, '/b', 2);
        expect(original).toEqual({ a: 1 });
        expect(result).not.toBe(original);
      });
    });

    describe('removePointer', () => {
      it('removes top level property', () => {
        const result = removePointer({ a: 1, b: 2 }, '/a');
        expect(result).toEqual({ b: 2 });
      });

      it('removes nested property', () => {
        const result = removePointer({ a: { b: 1, c: 2 } }, '/a/b');
        expect(result).toEqual({ a: { c: 2 } });
      });

      it('removes array element', () => {
        const result = removePointer({ arr: [1, 2, 3] }, '/arr/1');
        expect(result).toEqual({ arr: [1, 3] });
      });

      it('throws for root removal', () => {
        expect(() => removePointer({ a: 1 }, '')).toThrow('Cannot remove root');
      });

      it('is immutable', () => {
        const original = { a: 1, b: 2 };
        const result = removePointer(original, '/a');
        expect(original).toEqual({ a: 1, b: 2 });
        expect(result).not.toBe(original);
      });
    });
  });

  describe('Dot Path Notation', () => {
    describe('parseDotPath', () => {
      it('parses empty path', () => {
        expect(parseDotPath('')).toEqual([]);
      });

      it('parses simple path', () => {
        expect(parseDotPath('a.b.c')).toEqual(['a', 'b', 'c']);
      });

      it('parses bracket notation', () => {
        expect(parseDotPath('a[0].b')).toEqual(['a', '0', 'b']);
        expect(parseDotPath('a[0][1]')).toEqual(['a', '0', '1']);
      });

      it('parses mixed notation', () => {
        expect(parseDotPath('a.b[0].c')).toEqual(['a', 'b', '0', 'c']);
      });
    });

    describe('getPath', () => {
      const obj = {
        a: {
          b: {
            c: 42,
          },
          arr: [1, 2, { d: 3 }],
        },
      };

      it('gets nested value', () => {
        expect(getPath(obj, 'a.b.c')).toBe(42);
      });

      it('gets array element', () => {
        expect(getPath(obj, 'a.arr[0]')).toBe(1);
        expect(getPath(obj, 'a.arr[2].d')).toBe(3);
      });

      it('returns undefined for missing', () => {
        expect(getPath(obj, 'a.b.missing')).toBeUndefined();
      });
    });

    describe('getPathOr', () => {
      it('returns value when exists', () => {
        expect(getPathOr({ a: 1 }, 'a', 0)).toBe(1);
      });

      it('returns default when missing', () => {
        expect(getPathOr({ a: 1 }, 'b', 0)).toBe(0);
      });
    });

    describe('setPath', () => {
      it('sets nested value', () => {
        const result = setPath({ a: { b: 1 } }, 'a.c', 2);
        expect(result).toEqual({ a: { b: 1, c: 2 } });
      });

      it('sets array element', () => {
        const result = setPath({ arr: [1, 2] }, 'arr[1]', 99);
        expect(result).toEqual({ arr: [1, 99] });
      });

      it('creates nested structure', () => {
        const result = setPath({}, 'a.b.c', 1);
        expect(result).toEqual({ a: { b: { c: 1 } } });
      });
    });

    describe('updatePath', () => {
      it('updates existing value', () => {
        const result = updatePath({ a: 1 }, 'a', (v: number | undefined) => (v || 0) + 1);
        expect(result).toEqual({ a: 2 });
      });

      it('handles undefined', () => {
        const result = updatePath({}, 'a', (v: number | undefined) => (v || 0) + 1);
        expect(result).toEqual({ a: 1 });
      });
    });

    describe('removePath', () => {
      it('removes property', () => {
        const result = removePath({ a: 1, b: 2 }, 'a');
        expect(result).toEqual({ b: 2 });
      });

      it('removes nested property', () => {
        const result = removePath({ a: { b: 1, c: 2 } }, 'a.b');
        expect(result).toEqual({ a: { c: 2 } });
      });

      it('removes array element', () => {
        const result = removePath({ arr: [1, 2, 3] }, 'arr[1]');
        expect(result).toEqual({ arr: [1, 3] });
      });
    });

    describe('hasPath', () => {
      it('returns true for existing paths', () => {
        expect(hasPath({ a: { b: 1 } }, 'a.b')).toBe(true);
        expect(hasPath({ arr: [1, 2] }, 'arr[0]')).toBe(true);
      });

      it('returns false for missing paths', () => {
        expect(hasPath({ a: 1 }, 'b')).toBe(false);
        expect(hasPath({ arr: [1] }, 'arr[5]')).toBe(false);
      });
    });
  });

  describe('Flattening', () => {
    describe('flatten', () => {
      it('flattens simple object', () => {
        const result = flatten({ a: 1, b: 2 });
        expect(result).toEqual({ a: 1, b: 2 });
      });

      it('flattens nested object', () => {
        const result = flatten({ a: { b: { c: 1 } } });
        expect(result).toEqual({ 'a.b.c': 1 });
      });

      it('flattens arrays', () => {
        const result = flatten({ arr: [1, 2, 3] });
        expect(result).toEqual({
          'arr[0]': 1,
          'arr[1]': 2,
          'arr[2]': 3,
        });
      });

      it('handles mixed structures', () => {
        const result = flatten({
          a: 1,
          b: { c: 2 },
          d: [3, { e: 4 }],
        });
        expect(result).toEqual({
          a: 1,
          'b.c': 2,
          'd[0]': 3,
          'd[1].e': 4,
        });
      });

      it('respects maxDepth', () => {
        const result = flatten({ a: { b: { c: 1 } } }, { maxDepth: 1 });
        expect(result).toEqual({ a: { b: { c: 1 } } });
      });

      it('handles empty objects', () => {
        const result = flatten({ a: {} });
        expect(result).toEqual({ a: {} });
      });

      it('handles empty arrays', () => {
        const result = flatten({ a: [] });
        expect(result).toEqual({ a: [] });
      });
    });

    describe('unflatten', () => {
      it('unflattens simple object', () => {
        const result = unflatten({ a: 1, b: 2 });
        expect(result).toEqual({ a: 1, b: 2 });
      });

      it('unflattens nested paths', () => {
        const result = unflatten({ 'a.b.c': 1 });
        expect(result).toEqual({ a: { b: { c: 1 } } });
      });

      it('unflattens arrays', () => {
        const result = unflatten({ 'arr[0]': 1, 'arr[1]': 2 });
        expect(result).toEqual({ arr: [1, 2] });
      });

      it('round-trips with flatten', () => {
        const original = {
          a: 1,
          b: { c: 2, d: [3, 4] },
        };
        const flattened = flatten(original);
        const restored = unflatten(flattened);
        expect(restored).toEqual(original);
      });
    });
  });

  describe('JSON Patch', () => {
    describe('applyPatch', () => {
      it('applies add operation', () => {
        const result = applyPatch({ a: 1 }, { op: 'add', path: '/b', value: 2 });
        expect(result).toEqual({ a: 1, b: 2 });
      });

      it('applies remove operation', () => {
        const result = applyPatch({ a: 1, b: 2 }, { op: 'remove', path: '/a' });
        expect(result).toEqual({ b: 2 });
      });

      it('applies replace operation', () => {
        const result = applyPatch({ a: 1 }, { op: 'replace', path: '/a', value: 2 });
        expect(result).toEqual({ a: 2 });
      });

      it('throws on replace for missing path', () => {
        expect(() => applyPatch({ a: 1 }, { op: 'replace', path: '/b', value: 2 })).toThrow(
          'does not exist'
        );
      });

      it('applies move operation', () => {
        const result = applyPatch({ a: 1, b: 2 }, { op: 'move', from: '/a', path: '/c' });
        expect(result).toEqual({ b: 2, c: 1 });
      });

      it('applies copy operation', () => {
        const result = applyPatch({ a: 1 }, { op: 'copy', from: '/a', path: '/b' });
        expect(result).toEqual({ a: 1, b: 1 });
      });

      it('applies test operation (pass)', () => {
        const result = applyPatch({ a: 1 }, { op: 'test', path: '/a', value: 1 });
        expect(result).toEqual({ a: 1 });
      });

      it('throws on test operation (fail)', () => {
        expect(() => applyPatch({ a: 1 }, { op: 'test', path: '/a', value: 2 })).toThrow(
          'Test failed'
        );
      });
    });

    describe('applyPatches', () => {
      it('applies multiple operations', () => {
        const operations: PatchOperation[] = [
          { op: 'add', path: '/b', value: 2 },
          { op: 'remove', path: '/a' },
          { op: 'replace', path: '/b', value: 3 },
        ];
        const result = applyPatches({ a: 1 }, operations);
        expect(result).toEqual({ b: 3 });
      });
    });

    describe('createPatch', () => {
      it('creates patch for added property', () => {
        const patch = createPatch({ a: 1 }, { a: 1, b: 2 });
        expect(patch).toContainEqual({ op: 'add', path: '/b', value: 2 });
      });

      it('creates patch for removed property', () => {
        const patch = createPatch({ a: 1, b: 2 }, { a: 1 });
        expect(patch).toContainEqual({ op: 'remove', path: '/b' });
      });

      it('creates patch for changed value', () => {
        const patch = createPatch({ a: 1 }, { a: 2 });
        expect(patch).toContainEqual({ op: 'replace', path: '/a', value: 2 });
      });

      it('creates patch for nested changes', () => {
        const patch = createPatch({ a: { b: 1 } }, { a: { b: 2 } });
        expect(patch).toContainEqual({ op: 'replace', path: '/a/b', value: 2 });
      });

      it('creates patch for array changes', () => {
        const patch = createPatch({ arr: [1, 2] }, { arr: [1, 3] });
        expect(patch).toContainEqual({ op: 'replace', path: '/arr/1', value: 3 });
      });

      it('returns empty for identical objects', () => {
        const patch = createPatch({ a: 1 }, { a: 1 });
        expect(patch).toEqual([]);
      });
    });
  });

  describe('Path Utilities', () => {
    describe('getAllPaths', () => {
      it('gets all paths in object', () => {
        const paths = getAllPaths({
          a: 1,
          b: { c: 2 },
        });
        expect(paths).toContain('/a');
        expect(paths).toContain('/b/c');
      });

      it('gets array paths', () => {
        const paths = getAllPaths({ arr: [1, 2] });
        expect(paths).toContain('/arr/0');
        expect(paths).toContain('/arr/1');
      });
    });

    describe('getParentPointer', () => {
      it('gets parent of nested path', () => {
        expect(getParentPointer('/a/b/c')).toBe('/a/b');
      });

      it('gets parent of root level', () => {
        expect(getParentPointer('/a')).toBe('');
      });

      it('handles root', () => {
        expect(getParentPointer('')).toBe('');
        expect(getParentPointer('/')).toBe('');
      });
    });

    describe('getLastToken', () => {
      it('gets last token', () => {
        expect(getLastToken('/a/b/c')).toBe('c');
        expect(getLastToken('/a')).toBe('a');
      });

      it('handles root', () => {
        expect(getLastToken('')).toBe('');
      });
    });

    describe('joinPointers', () => {
      it('joins pointers', () => {
        expect(joinPointers('/a', '/b', '/c')).toBe('/a/b/c');
      });

      it('handles empty pointers', () => {
        expect(joinPointers('/a', '', '/b')).toBe('/a/b');
      });

      it('handles all empty', () => {
        expect(joinPointers('', '')).toBe('');
      });
    });

    describe('isChildPointer', () => {
      it('returns true for child paths', () => {
        expect(isChildPointer('/a', '/a/b')).toBe(true);
        expect(isChildPointer('/a/b', '/a/b/c')).toBe(true);
      });

      it('returns false for non-child paths', () => {
        expect(isChildPointer('/a', '/b')).toBe(false);
        expect(isChildPointer('/a/b', '/a/c')).toBe(false);
      });

      it('returns false for same path', () => {
        expect(isChildPointer('/a', '/a')).toBe(false);
      });

      it('root is parent of everything', () => {
        expect(isChildPointer('', '/a')).toBe(true);
        expect(isChildPointer('', '')).toBe(false);
      });
    });
  });
});
