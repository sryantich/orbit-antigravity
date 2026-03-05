import { describe, it, expect } from 'vitest';
import {
  encode,
  decode,
  encodeUrlSafe,
  decodeUrlSafe,
  encodeBytes,
  decodeBytes,
  encodeBytesUrlSafe,
  decodeBytesUrlSafe,
  encodeJson,
  decodeJson,
  encodeJsonUrlSafe,
  decodeJsonUrlSafe,
  isValidBase64,
  isValidUrlSafeBase64,
  tryDecode,
  tryDecodeUrlSafe,
  decodeJwtPayload,
  decodeJwtHeader,
  isJwtExpired,
  toDataUri,
  bytesToDataUri,
  parseDataUri,
  parseDataUriToBytes,
} from './base64';

describe('Base64 Utilities', () => {
  describe('Standard Base64', () => {
    it('encodes strings', () => {
      expect(encode('Hello')).toBe('SGVsbG8=');
      expect(encode('')).toBe('');
      expect(encode('abc')).toBe('YWJj');
    });

    it('decodes strings', () => {
      expect(decode('SGVsbG8=')).toBe('Hello');
      expect(decode('')).toBe('');
      expect(decode('YWJj')).toBe('abc');
    });

    it('round-trips correctly', () => {
      const inputs = ['Hello, World!', '你好', 'emoji: 🎉', 'special: <>&"\''];
      for (const input of inputs) {
        expect(decode(encode(input))).toBe(input);
      }
    });

    it('handles unicode', () => {
      const unicode = '日本語テスト';
      expect(decode(encode(unicode))).toBe(unicode);
    });
  });

  describe('URL-Safe Base64', () => {
    it('encodes without + / =', () => {
      // String that would normally produce + or /
      const input = '???>>>'; // Will produce characters needing replacement
      const encoded = encodeUrlSafe(input);
      expect(encoded).not.toContain('+');
      expect(encoded).not.toContain('/');
      expect(encoded).not.toContain('=');
    });

    it('decodes URL-safe strings', () => {
      const input = 'Hello, World!';
      const encoded = encodeUrlSafe(input);
      expect(decodeUrlSafe(encoded)).toBe(input);
    });

    it('round-trips correctly', () => {
      const inputs = ['test', 'longer test string', '123!@#'];
      for (const input of inputs) {
        expect(decodeUrlSafe(encodeUrlSafe(input))).toBe(input);
      }
    });
  });

  describe('Binary Data', () => {
    it('encodes Uint8Array', () => {
      const bytes = new Uint8Array([72, 101, 108, 108, 111]); // "Hello"
      expect(encodeBytes(bytes)).toBe('SGVsbG8=');
    });

    it('decodes to Uint8Array', () => {
      const bytes = decodeBytes('SGVsbG8=');
      expect(Array.from(bytes)).toEqual([72, 101, 108, 108, 111]);
    });

    it('round-trips binary data', () => {
      const original = new Uint8Array([0, 127, 255, 128, 64]);
      const result = decodeBytes(encodeBytes(original));
      expect(Array.from(result)).toEqual(Array.from(original));
    });

    it('encodeBytesUrlSafe removes padding', () => {
      const bytes = new Uint8Array([1, 2, 3]);
      const encoded = encodeBytesUrlSafe(bytes);
      expect(encoded).not.toContain('=');
    });

    it('decodeBytesUrlSafe handles no padding', () => {
      const original = new Uint8Array([1, 2, 3, 4, 5]);
      const result = decodeBytesUrlSafe(encodeBytesUrlSafe(original));
      expect(Array.from(result)).toEqual(Array.from(original));
    });
  });

  describe('JSON Encoding', () => {
    it('encodeJson encodes objects', () => {
      const obj = { name: 'test', value: 42 };
      const encoded = encodeJson(obj);
      expect(typeof encoded).toBe('string');
      expect(isValidBase64(encoded)).toBe(true);
    });

    it('decodeJson decodes to objects', () => {
      const original = { name: 'test', value: 42, nested: { a: 1 } };
      const result = decodeJson<typeof original>(encodeJson(original));
      expect(result).toEqual(original);
    });

    it('encodeJsonUrlSafe creates URL-safe output', () => {
      const obj = { data: 'test data with ???' };
      const encoded = encodeJsonUrlSafe(obj);
      expect(encoded).not.toContain('+');
      expect(encoded).not.toContain('/');
    });

    it('decodeJsonUrlSafe decodes correctly', () => {
      const original = { id: 123, name: 'test' };
      const result = decodeJsonUrlSafe<typeof original>(encodeJsonUrlSafe(original));
      expect(result).toEqual(original);
    });

    it('handles arrays', () => {
      const original = [1, 2, 3, { nested: true }];
      const result = decodeJson(encodeJson(original));
      expect(result).toEqual(original);
    });
  });

  describe('Validation', () => {
    it('isValidBase64 validates correctly', () => {
      expect(isValidBase64('SGVsbG8=')).toBe(true);
      expect(isValidBase64('YWJj')).toBe(true);
      expect(isValidBase64('')).toBe(true);
      expect(isValidBase64('not-valid!')).toBe(false);
      expect(isValidBase64('abc')).toBe(false); // Length not multiple of 4
    });

    it('isValidUrlSafeBase64 validates correctly', () => {
      expect(isValidUrlSafeBase64('SGVsbG8')).toBe(true);
      expect(isValidUrlSafeBase64('abc_def-123')).toBe(true);
      expect(isValidUrlSafeBase64('')).toBe(true);
      expect(isValidUrlSafeBase64('has spaces')).toBe(false);
      expect(isValidUrlSafeBase64('has+plus')).toBe(false);
    });

    it('tryDecode returns null on invalid input', () => {
      expect(tryDecode('SGVsbG8=')).toBe('Hello');
      expect(tryDecode('!invalid!')).toBe(null);
    });

    it('tryDecodeUrlSafe returns null on invalid input', () => {
      const valid = encodeUrlSafe('test');
      expect(tryDecodeUrlSafe(valid)).toBe('test');
      expect(tryDecodeUrlSafe('!invalid!')).toBe(null);
    });
  });

  describe('JWT Helpers', () => {
    // Sample JWT (not cryptographically valid, just for structure testing)
    const sampleHeader = { alg: 'HS256', typ: 'JWT' };
    const samplePayload = { sub: '123', name: 'Test', exp: 9999999999 };
    const sampleJwt = `${encodeJsonUrlSafe(sampleHeader)}.${encodeJsonUrlSafe(samplePayload)}.signature`;

    it('decodeJwtPayload extracts payload', () => {
      const payload = decodeJwtPayload<typeof samplePayload>(sampleJwt);
      expect(payload).toEqual(samplePayload);
    });

    it('decodeJwtHeader extracts header', () => {
      const header = decodeJwtHeader<typeof sampleHeader>(sampleJwt);
      expect(header).toEqual(sampleHeader);
    });

    it('decodeJwtPayload returns null for invalid JWT', () => {
      expect(decodeJwtPayload('not-a-jwt')).toBe(null);
      expect(decodeJwtPayload('')).toBe(null);
      expect(decodeJwtPayload('a.b')).toBe(null);
    });

    it('isJwtExpired checks expiration', () => {
      const futureJwt = `${encodeJsonUrlSafe({})}.${encodeJsonUrlSafe({ exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
      expect(isJwtExpired(futureJwt)).toBe(false);

      const expiredJwt = `${encodeJsonUrlSafe({})}.${encodeJsonUrlSafe({ exp: Math.floor(Date.now() / 1000) - 100 })}.sig`;
      expect(isJwtExpired(expiredJwt)).toBe(true);
    });

    it('isJwtExpired returns null for no exp claim', () => {
      const noExpJwt = `${encodeJsonUrlSafe({})}.${encodeJsonUrlSafe({ sub: '123' })}.sig`;
      expect(isJwtExpired(noExpJwt)).toBe(null);
    });

    it('isJwtExpired respects buffer', () => {
      const almostExpiredJwt = `${encodeJsonUrlSafe({})}.${encodeJsonUrlSafe({ exp: Math.floor(Date.now() / 1000) + 30 })}.sig`;
      expect(isJwtExpired(almostExpiredJwt, 0)).toBe(false);
      expect(isJwtExpired(almostExpiredJwt, 60)).toBe(true);
    });
  });

  describe('Data URI', () => {
    it('toDataUri creates valid URI', () => {
      const uri = toDataUri('Hello', 'text/plain');
      expect(uri).toBe('data:text/plain;base64,SGVsbG8=');
    });

    it('bytesToDataUri creates valid URI', () => {
      const bytes = new Uint8Array([72, 101, 108, 108, 111]);
      const uri = bytesToDataUri(bytes, 'application/octet-stream');
      expect(uri.startsWith('data:application/octet-stream;base64,')).toBe(true);
    });

    it('parseDataUri extracts content', () => {
      const uri = 'data:text/plain;base64,SGVsbG8=';
      const result = parseDataUri(uri);
      expect(result).toEqual({ mimeType: 'text/plain', data: 'Hello' });
    });

    it('parseDataUri returns null for invalid URI', () => {
      expect(parseDataUri('not-a-data-uri')).toBe(null);
      expect(parseDataUri('data:text/plain,notbase64')).toBe(null);
    });

    it('parseDataUriToBytes extracts binary content', () => {
      const bytes = new Uint8Array([1, 2, 3, 4, 5]);
      const uri = bytesToDataUri(bytes, 'application/octet-stream');
      const result = parseDataUriToBytes(uri);
      expect(result?.mimeType).toBe('application/octet-stream');
      expect(Array.from(result?.data ?? [])).toEqual(Array.from(bytes));
    });

    it('parseDataUriToBytes returns null for invalid URI', () => {
      expect(parseDataUriToBytes('invalid')).toBe(null);
    });

    it('round-trips data URIs', () => {
      const content = 'Test content with special chars: <>&';
      const uri = toDataUri(content, 'text/html');
      const result = parseDataUri(uri);
      expect(result?.data).toBe(content);
    });
  });
});
