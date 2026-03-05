import { describe, it, expect } from 'vitest';
import {
  djb2,
  fnv1a,
  murmur3,
  toHex,
  stringToHex,
  hexToString,
  serialize,
  fingerprint,
  strongFingerprint,
  fingerprintEquals,
  contentHash,
  contentKey,
  fileContentHash,
  checksum,
  xorChecksum,
  luhn,
  validateLuhn,
  randomHash,
  combineHashes,
  isValidHash,
  normalizeHash,
  hashEquals,
  structureFingerprint,
  sameStructure,
} from './hash';

describe('Hash Utilities', () => {
  describe('Simple Hash Functions', () => {
    it('djb2 produces consistent hashes', () => {
      expect(djb2('hello')).toBe(djb2('hello'));
      expect(djb2('hello')).not.toBe(djb2('world'));
    });

    it('djb2 produces positive numbers', () => {
      expect(djb2('')).toBeGreaterThanOrEqual(0);
      expect(djb2('test')).toBeGreaterThanOrEqual(0);
    });

    it('fnv1a produces consistent hashes', () => {
      expect(fnv1a('hello')).toBe(fnv1a('hello'));
      expect(fnv1a('hello')).not.toBe(fnv1a('world'));
    });

    it('fnv1a produces positive numbers', () => {
      expect(fnv1a('')).toBeGreaterThanOrEqual(0);
      expect(fnv1a('test')).toBeGreaterThanOrEqual(0);
    });

    it('murmur3 produces consistent hashes', () => {
      expect(murmur3('hello')).toBe(murmur3('hello'));
      expect(murmur3('hello')).not.toBe(murmur3('world'));
    });

    it('murmur3 respects seed', () => {
      expect(murmur3('hello', 0)).not.toBe(murmur3('hello', 42));
    });

    it('murmur3 handles various string lengths', () => {
      expect(murmur3('a')).toBeGreaterThanOrEqual(0);
      expect(murmur3('ab')).toBeGreaterThanOrEqual(0);
      expect(murmur3('abc')).toBeGreaterThanOrEqual(0);
      expect(murmur3('abcd')).toBeGreaterThanOrEqual(0);
      expect(murmur3('abcde')).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Hex Conversion', () => {
    it('toHex converts numbers to hex', () => {
      expect(toHex(255, 2)).toBe('ff');
      expect(toHex(256, 4)).toBe('0100');
      expect(toHex(0, 8)).toBe('00000000');
    });

    it('stringToHex converts strings', () => {
      expect(stringToHex('AB')).toBe('4142');
      expect(stringToHex('')).toBe('');
    });

    it('hexToString reverses stringToHex', () => {
      const original = 'Hello';
      expect(hexToString(stringToHex(original))).toBe(original);
    });
  });

  describe('Serialization', () => {
    it('serializes primitives', () => {
      expect(serialize(null)).toBe('null');
      expect(serialize(undefined)).toBe('undefined');
      expect(serialize(true)).toBe('true');
      expect(serialize(42)).toBe('42');
      expect(serialize('hello')).toBe('"hello"');
    });

    it('serializes arrays', () => {
      expect(serialize([1, 2, 3])).toBe('[1,2,3]');
      expect(serialize([])).toBe('[]');
    });

    it('serializes objects with sorted keys', () => {
      expect(serialize({ b: 2, a: 1 })).toBe('{"a":1,"b":2}');
    });

    it('serializes objects without sorting keys', () => {
      const result = serialize({ b: 2, a: 1 }, { sortKeys: false });
      expect(result).toContain('"a":1');
      expect(result).toContain('"b":2');
    });

    it('handles nested structures', () => {
      expect(serialize({ a: [1, { b: 2 }] })).toBe('{"a":[1,{"b":2}]}');
    });

    it('handles Date objects', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      expect(serialize(date)).toBe('Date(2024-01-01T00:00:00.000Z)');
    });

    it('handles RegExp objects', () => {
      expect(serialize(/test/gi)).toBe('RegExp(/test/gi)');
    });

    it('handles Map and Set', () => {
      const map = new Map([['a', 1]]);
      expect(serialize(map)).toContain('Map{');

      const set = new Set([1, 2, 3]);
      expect(serialize(set)).toContain('Set{');
    });

    it('handles circular references', () => {
      const obj: Record<string, unknown> = { a: 1 };
      obj.self = obj;
      expect(serialize(obj)).toContain('[Circular]');
    });

    it('ignores specified keys', () => {
      const result = serialize({ a: 1, b: 2, c: 3 }, { ignoreKeys: ['b'] });
      expect(result).toBe('{"a":1,"c":3}');
    });
  });

  describe('Fingerprinting', () => {
    it('fingerprint creates consistent hashes', () => {
      const obj = { name: 'test', value: 42 };
      expect(fingerprint(obj)).toBe(fingerprint(obj));
      expect(fingerprint(obj)).toBe(fingerprint({ name: 'test', value: 42 }));
    });

    it('fingerprint is order-independent for objects', () => {
      expect(fingerprint({ a: 1, b: 2 })).toBe(fingerprint({ b: 2, a: 1 }));
    });

    it('fingerprint returns hex string', () => {
      const fp = fingerprint({ test: true });
      expect(fp).toMatch(/^[0-9a-f]{8}$/);
    });

    it('strongFingerprint creates longer hashes', () => {
      const fp = strongFingerprint({ test: true });
      expect(fp.length).toBe(24); // 8 * 3
    });

    it('fingerprintEquals compares values', () => {
      expect(fingerprintEquals({ a: 1 }, { a: 1 })).toBe(true);
      expect(fingerprintEquals({ a: 1 }, { a: 2 })).toBe(false);
    });
  });

  describe('Content Hashing', () => {
    it('contentHash creates consistent hashes', () => {
      expect(contentHash('hello')).toBe(contentHash('hello'));
      expect(contentHash('hello')).not.toBe(contentHash('world'));
    });

    it('contentKey creates prefixed keys', () => {
      const key = contentKey({ id: 1 }, 'user');
      expect(key).toMatch(/^user:[0-9a-f]{8}$/);
    });

    it('contentKey without prefix', () => {
      const key = contentKey({ id: 1 });
      expect(key).toMatch(/^[0-9a-f]{8}$/);
    });

    it('fileContentHash normalizes line endings', () => {
      expect(fileContentHash('a\r\nb')).toBe(fileContentHash('a\nb'));
    });

    it('fileContentHash includes extension', () => {
      const hash = fileContentHash('content', 'file.ts');
      expect(hash).toMatch(/^ts-[0-9a-f]{8}$/);
    });
  });

  describe('Checksum Functions', () => {
    it('checksum sums character codes', () => {
      expect(checksum('AB')).toBe(65 + 66);
      expect(checksum('')).toBe(0);
    });

    it('xorChecksum XORs character codes', () => {
      expect(xorChecksum('AB')).toBe(65 ^ 66);
      expect(xorChecksum('')).toBe(0);
    });

    it('luhn calculates check digit', () => {
      // Verify: for '1234', check digit should be 6
      expect(luhn('1234')).toBe(6);
      // For empty input
      expect(luhn('')).toBe(0);
    });

    it('validateLuhn validates numbers', () => {
      // '12346' = payload '1234' + check digit '6'
      expect(validateLuhn('12346')).toBe(true);
      expect(validateLuhn('12340')).toBe(false);
    });
  });

  describe('Utility Functions', () => {
    it('randomHash generates hex strings', () => {
      const hash = randomHash(16);
      expect(hash.length).toBe(16);
      expect(hash).toMatch(/^[0-9a-f]+$/);
    });

    it('randomHash uses default length', () => {
      expect(randomHash().length).toBe(8);
    });

    it('combineHashes combines multiple hashes', () => {
      const h1 = fingerprint({ a: 1 });
      const h2 = fingerprint({ b: 2 });
      const combined = combineHashes(h1, h2);
      expect(combined).toMatch(/^[0-9a-f]{8}$/);
    });

    it('combineHashes accepts numbers', () => {
      const combined = combineHashes(123, 456);
      expect(combined).toMatch(/^[0-9a-f]{8}$/);
    });

    it('isValidHash validates hex strings', () => {
      expect(isValidHash('deadbeef')).toBe(true);
      expect(isValidHash('DEADBEEF')).toBe(true);
      expect(isValidHash('not-hex!')).toBe(false);
    });

    it('isValidHash checks length', () => {
      expect(isValidHash('deadbeef', 8)).toBe(true);
      expect(isValidHash('deadbeef', 4)).toBe(false);
    });

    it('normalizeHash lowercases and removes prefix', () => {
      expect(normalizeHash('0xDEADBEEF')).toBe('deadbeef');
      expect(normalizeHash('ABCD')).toBe('abcd');
    });

    it('hashEquals compares hashes safely', () => {
      expect(hashEquals('deadbeef', 'DEADBEEF')).toBe(true);
      expect(hashEquals('0xabcd', 'abcd')).toBe(true);
      expect(hashEquals('abcd', 'dcba')).toBe(false);
      expect(hashEquals('abc', 'abcd')).toBe(false);
    });
  });

  describe('Structure Fingerprinting', () => {
    it('structureFingerprint captures object structure', () => {
      const fp1 = structureFingerprint({ name: 'test', age: 30 });
      const fp2 = structureFingerprint({ name: 'other', age: 25 });
      expect(fp1).toBe(fp2); // Same structure, different values
    });

    it('structureFingerprint differs for different structures', () => {
      const fp1 = structureFingerprint({ name: 'test' });
      const fp2 = structureFingerprint({ id: 'test' });
      expect(fp1).not.toBe(fp2);
    });

    it('structureFingerprint handles arrays', () => {
      const fp1 = structureFingerprint([1, 2, 3]);
      const fp2 = structureFingerprint([4, 5, 6]);
      expect(fp1).toBe(fp2); // Same structure
    });

    it('structureFingerprint handles mixed array types', () => {
      const fp1 = structureFingerprint([1, 'a', true]);
      const fp2 = structureFingerprint([2, 'b', false]);
      expect(fp1).toBe(fp2); // Same types
    });

    it('sameStructure compares structures', () => {
      expect(sameStructure({ a: 1 }, { a: 2 })).toBe(true);
      expect(sameStructure({ a: 1 }, { b: 1 })).toBe(false);
      expect(sameStructure([1, 2], [3, 4])).toBe(true);
    });
  });
});
