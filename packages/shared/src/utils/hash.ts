/**
 * Hash and fingerprint utilities
 * Platform-agnostic hashing for content comparison and identification
 */

// ============================================
// Types
// ============================================

export type HashAlgorithm = 'sha1' | 'sha256' | 'sha384' | 'sha512' | 'md5';

export interface HashOptions {
  /** Hash algorithm to use */
  algorithm?: HashAlgorithm;
  /** Output encoding */
  encoding?: 'hex' | 'base64' | 'base64url';
}

export interface FingerprintOptions extends HashOptions {
  /** Include keys in fingerprint */
  includeKeys?: boolean;
  /** Sort object keys for consistent hashing */
  sortKeys?: boolean;
  /** Ignore specified keys */
  ignoreKeys?: string[];
}

// ============================================
// Constants
// ============================================

const HEX_CHARS = '0123456789abcdef';

// ============================================
// Simple Hash Functions (Non-Crypto)
// ============================================

/**
 * Simple string hash (djb2 algorithm)
 * Fast but NOT cryptographically secure
 */
export function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return hash >>> 0; // Convert to unsigned 32-bit
}

/**
 * Simple string hash (fnv1a algorithm)
 * Fast but NOT cryptographically secure
 */
export function fnv1a(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = (hash * 16777619) >>> 0;
  }
  return hash;
}

/**
 * MurmurHash3 32-bit implementation
 * Fast non-cryptographic hash
 */
export function murmur3(str: string, seed: number = 0): number {
  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  const len = str.length;
  let h1 = seed;
  let i = 0;

  // Body
  while (i + 4 <= len) {
    let k1 =
      (str.charCodeAt(i) & 0xff) |
      ((str.charCodeAt(i + 1) & 0xff) << 8) |
      ((str.charCodeAt(i + 2) & 0xff) << 16) |
      ((str.charCodeAt(i + 3) & 0xff) << 24);

    k1 = Math.imul(k1, c1);
    k1 = (k1 << 15) | (k1 >>> 17);
    k1 = Math.imul(k1, c2);

    h1 ^= k1;
    h1 = (h1 << 13) | (h1 >>> 19);
    h1 = Math.imul(h1, 5) + 0xe6546b64;

    i += 4;
  }

  // Tail
  let k1 = 0;
  const remaining = len & 3;
  if (remaining >= 3) k1 ^= (str.charCodeAt(i + 2) & 0xff) << 16;
  if (remaining >= 2) k1 ^= (str.charCodeAt(i + 1) & 0xff) << 8;
  if (remaining >= 1) {
    k1 ^= str.charCodeAt(i) & 0xff;
    k1 = Math.imul(k1, c1);
    k1 = (k1 << 15) | (k1 >>> 17);
    k1 = Math.imul(k1, c2);
    h1 ^= k1;
  }

  // Finalization
  h1 ^= len;
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x85ebca6b);
  h1 ^= h1 >>> 13;
  h1 = Math.imul(h1, 0xc2b2ae35);
  h1 ^= h1 >>> 16;

  return h1 >>> 0;
}

/**
 * Convert number to hex string
 */
export function toHex(n: number, padding: number = 8): string {
  let hex = '';
  for (let i = (padding - 1) * 4; i >= 0; i -= 4) {
    hex += HEX_CHARS[(n >>> i) & 0xf];
  }
  return hex;
}

/**
 * Convert string to hex representation
 */
export function stringToHex(str: string): string {
  let hex = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    hex += HEX_CHARS[(code >>> 4) & 0xf];
    hex += HEX_CHARS[code & 0xf];
  }
  return hex;
}

/**
 * Convert hex to string
 */
export function hexToString(hex: string): string {
  let str = '';
  for (let i = 0; i < hex.length; i += 2) {
    str += String.fromCharCode(parseInt(hex.substring(i, i + 2), 16));
  }
  return str;
}

// ============================================
// Fingerprinting
// ============================================

/**
 * Create a stable string representation for hashing
 */
export function serialize(value: unknown, options: FingerprintOptions = {}): string {
  const { sortKeys = true, ignoreKeys = [] } = options;
  const ignoreSet = new Set(ignoreKeys);

  const seen = new WeakSet();

  const process = (v: unknown): string => {
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';

    const type = typeof v;

    if (type === 'boolean' || type === 'number') {
      return String(v);
    }

    if (type === 'string') {
      return JSON.stringify(v);
    }

    if (type === 'function') {
      return `[Function:${(v as () => void).name || 'anonymous'}]`;
    }

    if (type === 'symbol') {
      return `[Symbol:${(v as symbol).description || ''}]`;
    }

    if (type === 'bigint') {
      return `${v}n`;
    }

    if (Array.isArray(v)) {
      if (seen.has(v)) return '[Circular]';
      seen.add(v);
      const items = v.map(process).join(',');
      return `[${items}]`;
    }

    if (v instanceof Date) {
      return `Date(${v.toISOString()})`;
    }

    if (v instanceof RegExp) {
      return `RegExp(${v.toString()})`;
    }

    if (v instanceof Map) {
      const entries = Array.from(v.entries())
        .map(([k, val]) => `${process(k)}:${process(val)}`)
        .sort();
      return `Map{${entries.join(',')}}`;
    }

    if (v instanceof Set) {
      const values = Array.from(v).map(process).sort();
      return `Set{${values.join(',')}}`;
    }

    if (type === 'object' && v !== null) {
      if (seen.has(v as object)) return '[Circular]';
      seen.add(v as object);

      let keys = Object.keys(v as object);

      // Filter ignored keys
      if (ignoreSet.size > 0) {
        keys = keys.filter((k) => !ignoreSet.has(k));
      }

      // Sort keys for consistency
      if (sortKeys) {
        keys.sort();
      }

      const pairs = keys.map(
        (k) => `${JSON.stringify(k)}:${process((v as Record<string, unknown>)[k])}`
      );
      return `{${pairs.join(',')}}`;
    }

    return String(v);
  };

  return process(value);
}

/**
 * Create a simple fingerprint of a value
 * Returns a short hash string suitable for comparison
 */
export function fingerprint(value: unknown, options: FingerprintOptions = {}): string {
  const serialized = serialize(value, options);
  const hash = murmur3(serialized);
  return toHex(hash);
}

/**
 * Create a fingerprint using multiple hash algorithms for better uniqueness
 */
export function strongFingerprint(value: unknown, options: FingerprintOptions = {}): string {
  const serialized = serialize(value, options);
  const hash1 = murmur3(serialized, 0);
  const hash2 = murmur3(serialized, 0x9747b28c);
  const hash3 = fnv1a(serialized);
  return `${toHex(hash1)}${toHex(hash2)}${toHex(hash3)}`;
}

/**
 * Check if two values have the same fingerprint
 */
export function fingerprintEquals(
  a: unknown,
  b: unknown,
  options: FingerprintOptions = {}
): boolean {
  return fingerprint(a, options) === fingerprint(b, options);
}

// ============================================
// Content Hashing
// ============================================

/**
 * Create a simple content hash for strings
 */
export function contentHash(content: string): string {
  const hash = murmur3(content);
  return toHex(hash);
}

/**
 * Create a content-addressable key from value
 */
export function contentKey(value: unknown, prefix: string = ''): string {
  const hash = fingerprint(value);
  return prefix ? `${prefix}:${hash}` : hash;
}

/**
 * Hash for file content (simulated without actual file access)
 */
export function fileContentHash(content: string, filename?: string): string {
  const normalizedContent = content.replace(/\r\n/g, '\n');
  const hash = murmur3(normalizedContent);
  const ext = filename ? filename.split('.').pop() || '' : '';
  return `${ext ? ext + '-' : ''}${toHex(hash)}`;
}

// ============================================
// Checksum Functions
// ============================================

/**
 * Calculate a simple checksum
 */
export function checksum(str: string): number {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum = (sum + str.charCodeAt(i)) >>> 0;
  }
  return sum;
}

/**
 * Calculate XOR checksum
 */
export function xorChecksum(str: string): number {
  let xor = 0;
  for (let i = 0; i < str.length; i++) {
    xor ^= str.charCodeAt(i);
  }
  return xor;
}

/**
 * Luhn algorithm for checksum validation (used in credit cards, etc.)
 */
export function luhn(digits: string): number {
  let sum = 0;
  let isEven = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isEven = !isEven;
  }

  return (10 - (sum % 10)) % 10;
}

/**
 * Validate a number using Luhn algorithm
 */
export function validateLuhn(digits: string): boolean {
  const checkDigit = parseInt(digits[digits.length - 1], 10);
  const payload = digits.slice(0, -1);
  return luhn(payload) === checkDigit;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Generate a random hash-like string
 */
export function randomHash(length: number = 8): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += HEX_CHARS[Math.floor(Math.random() * 16)];
  }
  return result;
}

/**
 * Create a hash from multiple values
 */
export function combineHashes(...hashes: (string | number)[]): string {
  const combined = hashes.map((h) => (typeof h === 'number' ? toHex(h) : h)).join('');
  return toHex(murmur3(combined));
}

/**
 * Check if string looks like a valid hex hash
 */
export function isValidHash(str: string, length?: number): boolean {
  if (length !== undefined && str.length !== length) return false;
  return /^[0-9a-f]+$/i.test(str);
}

/**
 * Normalize a hash string (lowercase, no prefix)
 */
export function normalizeHash(hash: string): string {
  return hash.toLowerCase().replace(/^0x/, '');
}

/**
 * Compare two hashes in constant time (timing-safe comparison)
 */
export function hashEquals(a: string, b: string): boolean {
  const normalA = normalizeHash(a);
  const normalB = normalizeHash(b);

  if (normalA.length !== normalB.length) return false;

  let result = 0;
  for (let i = 0; i < normalA.length; i++) {
    result |= normalA.charCodeAt(i) ^ normalB.charCodeAt(i);
  }

  return result === 0;
}

// ============================================
// Object Diff Fingerprinting
// ============================================

/**
 * Create a fingerprint that captures the structure of an object
 */
export function structureFingerprint(value: unknown): string {
  const getStructure = (v: unknown): string => {
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';

    const type = typeof v;
    if (type !== 'object') return type;

    if (Array.isArray(v)) {
      if (v.length === 0) return '[]';
      const itemTypes = new Set(v.map(getStructure));
      return `[${Array.from(itemTypes).sort().join('|')}]`;
    }

    const keys = Object.keys(v as object).sort();
    const pairs = keys.map((k) => `${k}:${getStructure((v as Record<string, unknown>)[k])}`);
    return `{${pairs.join(',')}}`;
  };

  return toHex(murmur3(getStructure(value)));
}

/**
 * Check if two values have the same structure
 */
export function sameStructure(a: unknown, b: unknown): boolean {
  return structureFingerprint(a) === structureFingerprint(b);
}
