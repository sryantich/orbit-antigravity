/**
 * ID generation utilities
 */

// ============================================
// Constants
// ============================================

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const ALPHANUMERIC = 'abcdefghijklmnopqrstuvwxyz0123456789';

// ============================================
// Simple ID Generators
// ============================================

/**
 * Generate a random string of specified length
 */
export function randomString(length: number, alphabet: string = ALPHANUMERIC): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

/**
 * Generate a nanoid-like ID (URL-safe, compact)
 * Default: 21 characters, ~128 bits of entropy
 */
export function nanoid(size: number = 21): string {
  const urlSafe = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  return randomString(size, urlSafe);
}

/**
 * Generate a CUID-like ID
 * Format: c[timestamp][random]
 * Length: 25 characters
 */
export function cuid(): string {
  const timestamp = Date.now().toString(36);
  const random = randomString(25 - 1 - timestamp.length, ALPHABET + '0123456789');
  return 'c' + timestamp + random;
}

/**
 * Generate a UUID v4
 */
export function uuid(): string {
  // Generate random bytes
  const bytes = new Array(16);
  for (let i = 0; i < 16; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }

  // Set version (4) and variant (RFC4122)
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant RFC4122

  // Convert to hex string with dashes
  const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}

/**
 * Generate a short ID (8 characters)
 * Good for user-friendly IDs
 */
export function shortId(): string {
  return nanoid(8);
}

/**
 * Generate a timestamp-based ID
 * Format: [timestamp]-[random]
 */
export function timestampId(randomLength: number = 6): string {
  const timestamp = Date.now().toString(36);
  const random = randomString(randomLength, ALPHANUMERIC);
  return `${timestamp}-${random}`;
}

/**
 * Generate a prefixed ID
 * Format: [prefix]_[nanoid]
 */
export function prefixedId(prefix: string, size: number = 16): string {
  return `${prefix}_${nanoid(size)}`;
}

// ============================================
// ID Parsing Utilities
// ============================================

/**
 * Extract timestamp from a CUID
 * Returns null if not a valid CUID
 */
export function extractCuidTimestamp(id: string): Date | null {
  if (!id.startsWith('c') || id.length !== 25) {
    return null;
  }

  // Extract the timestamp portion (after 'c', variable length based on time)
  // CUIDs use base36 timestamp, typically 8-9 characters
  for (let len = 8; len <= 12; len++) {
    const timestampStr = id.slice(1, 1 + len);
    const timestamp = parseInt(timestampStr, 36);
    if (!isNaN(timestamp) && timestamp > 1000000000000 && timestamp < 9999999999999) {
      return new Date(timestamp);
    }
  }

  return null;
}

/**
 * Extract timestamp from a timestamp-based ID
 * Returns null if not a valid timestamp ID
 */
export function extractTimestampIdTime(id: string): Date | null {
  const parts = id.split('-');
  if (parts.length !== 2) {
    return null;
  }

  const timestamp = parseInt(parts[0], 36);
  if (isNaN(timestamp)) {
    return null;
  }

  return new Date(timestamp);
}

/**
 * Extract prefix from a prefixed ID
 * Returns null if not a valid prefixed ID
 */
export function extractIdPrefix(id: string): string | null {
  const underscoreIndex = id.indexOf('_');
  if (underscoreIndex === -1) {
    return null;
  }
  return id.slice(0, underscoreIndex);
}

// ============================================
// ID Validation
// ============================================

/**
 * Check if a string looks like a UUID v4
 */
export function isUuidFormat(id: string): boolean {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return regex.test(id);
}

/**
 * Check if a string looks like a CUID
 */
export function isCuidFormat(id: string): boolean {
  const regex = /^c[a-z0-9]{24}$/;
  return regex.test(id);
}

/**
 * Check if a string looks like a nanoid (default size)
 */
export function isNanoidFormat(id: string, size: number = 21): boolean {
  const regex = new RegExp(`^[A-Za-z0-9_-]{${size}}$`);
  return regex.test(id);
}

/**
 * Check if a string looks like a prefixed ID
 */
export function isPrefixedIdFormat(id: string, prefix?: string): boolean {
  if (prefix) {
    return id.startsWith(`${prefix}_`) && id.length > prefix.length + 1;
  }
  return /^[a-z]+_[A-Za-z0-9_-]+$/.test(id);
}

// ============================================
// ID Generators for Specific Entities
// ============================================

/**
 * Generate an instance ID
 */
export function instanceId(): string {
  return prefixedId('inst', 16);
}

/**
 * Generate an agent ID
 */
export function agentId(): string {
  return prefixedId('agent', 16);
}

/**
 * Generate an artifact ID
 */
export function artifactId(): string {
  return prefixedId('art', 16);
}

/**
 * Generate a session ID
 */
export function sessionId(): string {
  return prefixedId('sess', 20);
}

/**
 * Generate a request ID (for tracing)
 */
export function requestId(): string {
  return prefixedId('req', 16);
}
