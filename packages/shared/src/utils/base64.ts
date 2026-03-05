/**
 * Base64 encoding/decoding utilities
 * Works in both Node.js and browser environments
 */

// ============================================
// Standard Base64
// ============================================

/**
 * Encode a string to Base64
 */
export function encode(input: string): string {
  if (typeof Buffer !== 'undefined') {
    // Node.js
    return Buffer.from(input, 'utf-8').toString('base64');
  }
  // Browser
  return btoa(unescape(encodeURIComponent(input)));
}

/**
 * Decode a Base64 string
 */
export function decode(input: string): string {
  if (typeof Buffer !== 'undefined') {
    // Node.js
    return Buffer.from(input, 'base64').toString('utf-8');
  }
  // Browser
  return decodeURIComponent(escape(atob(input)));
}

// ============================================
// URL-Safe Base64
// ============================================

/**
 * Encode to URL-safe Base64 (RFC 4648)
 * Replaces + with -, / with _, removes padding
 */
export function encodeUrlSafe(input: string): string {
  return encode(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decode URL-safe Base64
 */
export function decodeUrlSafe(input: string): string {
  // Add padding back if necessary
  let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (base64.length % 4)) % 4;
  base64 += '='.repeat(padding);
  return decode(base64);
}

// ============================================
// Binary Data
// ============================================

/**
 * Encode Uint8Array to Base64
 */
export function encodeBytes(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  // Browser
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decode Base64 to Uint8Array
 */
export function decodeBytes(input: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(input, 'base64'));
  }
  // Browser
  const binary = atob(input);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encode Uint8Array to URL-safe Base64
 */
export function encodeBytesUrlSafe(bytes: Uint8Array): string {
  return encodeBytes(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decode URL-safe Base64 to Uint8Array
 */
export function decodeBytesUrlSafe(input: string): Uint8Array {
  let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (base64.length % 4)) % 4;
  base64 += '='.repeat(padding);
  return decodeBytes(base64);
}

// ============================================
// JSON Encoding
// ============================================

/**
 * Encode JSON object to Base64
 */
export function encodeJson<T>(data: T): string {
  return encode(JSON.stringify(data));
}

/**
 * Decode Base64 to JSON object
 */
export function decodeJson<T>(input: string): T {
  return JSON.parse(decode(input)) as T;
}

/**
 * Encode JSON object to URL-safe Base64
 */
export function encodeJsonUrlSafe<T>(data: T): string {
  return encodeUrlSafe(JSON.stringify(data));
}

/**
 * Decode URL-safe Base64 to JSON object
 */
export function decodeJsonUrlSafe<T>(input: string): T {
  return JSON.parse(decodeUrlSafe(input)) as T;
}

// ============================================
// Validation
// ============================================

/**
 * Check if string is valid Base64
 */
export function isValidBase64(input: string): boolean {
  if (input.length === 0) return true;
  // Standard Base64 regex
  return /^[A-Za-z0-9+/]*={0,2}$/.test(input) && input.length % 4 === 0;
}

/**
 * Check if string is valid URL-safe Base64
 */
export function isValidUrlSafeBase64(input: string): boolean {
  if (input.length === 0) return true;
  // URL-safe Base64 regex (no padding required)
  return /^[A-Za-z0-9_-]*$/.test(input);
}

/**
 * Try to decode Base64, return null on failure
 */
export function tryDecode(input: string): string | null {
  if (!isValidBase64(input)) return null;
  try {
    return decode(input);
  } catch {
    return null;
  }
}

/**
 * Try to decode URL-safe Base64, return null on failure
 */
export function tryDecodeUrlSafe(input: string): string | null {
  if (!isValidUrlSafeBase64(input)) return null;
  try {
    return decodeUrlSafe(input);
  } catch {
    return null;
  }
}

// ============================================
// JWT-related Helpers
// ============================================

/**
 * Decode JWT payload without verification
 * WARNING: This does NOT verify the signature
 */
export function decodeJwtPayload<T>(jwt: string): T | null {
  const parts = jwt.split('.');
  if (parts.length !== 3) return null;

  try {
    return decodeJsonUrlSafe<T>(parts[1]);
  } catch {
    return null;
  }
}

/**
 * Decode JWT header without verification
 */
export function decodeJwtHeader<T>(jwt: string): T | null {
  const parts = jwt.split('.');
  if (parts.length !== 3) return null;

  try {
    return decodeJsonUrlSafe<T>(parts[0]);
  } catch {
    return null;
  }
}

/**
 * Check if a JWT is expired based on exp claim
 * Returns true if expired, false if valid, null if no exp claim
 */
export function isJwtExpired(jwt: string, bufferSeconds: number = 0): boolean | null {
  const payload = decodeJwtPayload<{ exp?: number }>(jwt);
  if (!payload || typeof payload.exp !== 'number') return null;

  const now = Math.floor(Date.now() / 1000);
  return now >= payload.exp - bufferSeconds;
}

// ============================================
// Data URI
// ============================================

/**
 * Create a data URI from content
 */
export function toDataUri(content: string, mimeType: string = 'text/plain'): string {
  return `data:${mimeType};base64,${encode(content)}`;
}

/**
 * Create a data URI from bytes
 */
export function bytesToDataUri(
  bytes: Uint8Array,
  mimeType: string = 'application/octet-stream'
): string {
  return `data:${mimeType};base64,${encodeBytes(bytes)}`;
}

/**
 * Parse a data URI
 */
export function parseDataUri(uri: string): { mimeType: string; data: string } | null {
  const match = uri.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;

  try {
    return {
      mimeType: match[1],
      data: decode(match[2]),
    };
  } catch {
    return null;
  }
}

/**
 * Parse a data URI to bytes
 */
export function parseDataUriToBytes(uri: string): { mimeType: string; data: Uint8Array } | null {
  const match = uri.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;

  try {
    return {
      mimeType: match[1],
      data: decodeBytes(match[2]),
    };
  } catch {
    return null;
  }
}
