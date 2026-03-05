import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  randomString,
  nanoid,
  cuid,
  uuid,
  shortId,
  timestampId,
  prefixedId,
  extractCuidTimestamp,
  extractTimestampIdTime,
  extractIdPrefix,
  isUuidFormat,
  isCuidFormat,
  isNanoidFormat,
  isPrefixedIdFormat,
  instanceId,
  agentId,
  artifactId,
  sessionId,
  requestId,
} from './id';

describe('ID Utilities', () => {
  describe('randomString', () => {
    it('generates string of specified length', () => {
      expect(randomString(10).length).toBe(10);
      expect(randomString(5).length).toBe(5);
      expect(randomString(20).length).toBe(20);
    });

    it('uses custom alphabet', () => {
      const result = randomString(10, 'abc');
      expect(result).toMatch(/^[abc]+$/);
    });

    it('generates different strings each time', () => {
      const a = randomString(20);
      const b = randomString(20);
      expect(a).not.toBe(b);
    });
  });

  describe('nanoid', () => {
    it('generates 21 character ID by default', () => {
      expect(nanoid().length).toBe(21);
    });

    it('generates ID of custom size', () => {
      expect(nanoid(10).length).toBe(10);
      expect(nanoid(30).length).toBe(30);
    });

    it('generates URL-safe characters', () => {
      const id = nanoid();
      expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
    });

    it('generates unique IDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => nanoid()));
      expect(ids.size).toBe(100);
    });
  });

  describe('cuid', () => {
    it('generates 25 character ID', () => {
      expect(cuid().length).toBe(25);
    });

    it('starts with c', () => {
      expect(cuid().startsWith('c')).toBe(true);
    });

    it('uses lowercase alphanumeric', () => {
      const id = cuid();
      expect(id).toMatch(/^c[a-z0-9]+$/);
    });

    it('generates unique IDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => cuid()));
      expect(ids.size).toBe(100);
    });
  });

  describe('uuid', () => {
    it('generates valid UUID v4 format', () => {
      const id = uuid();
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    });

    it('generates unique UUIDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => uuid()));
      expect(ids.size).toBe(100);
    });

    it('has correct version digit (4)', () => {
      const id = uuid();
      expect(id[14]).toBe('4');
    });

    it('has correct variant bits', () => {
      const id = uuid();
      const variantChar = id[19];
      expect(['8', '9', 'a', 'b']).toContain(variantChar);
    });
  });

  describe('shortId', () => {
    it('generates 8 character ID', () => {
      expect(shortId().length).toBe(8);
    });

    it('is URL-safe', () => {
      expect(shortId()).toMatch(/^[A-Za-z0-9_-]+$/);
    });
  });

  describe('timestampId', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-01-15T10:00:00.000Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('generates ID with timestamp and random suffix', () => {
      const id = timestampId();
      expect(id).toMatch(/^[a-z0-9]+-[a-z0-9]+$/);
    });

    it('uses custom random length', () => {
      const id = timestampId(10);
      const parts = id.split('-');
      expect(parts[1].length).toBe(10);
    });
  });

  describe('prefixedId', () => {
    it('generates ID with prefix', () => {
      const id = prefixedId('test');
      expect(id.startsWith('test_')).toBe(true);
    });

    it('uses custom size', () => {
      const id = prefixedId('test', 10);
      expect(id.length).toBe(5 + 10); // prefix + underscore + nanoid
    });
  });

  describe('extractCuidTimestamp', () => {
    it('returns null for invalid CUID', () => {
      expect(extractCuidTimestamp('invalid')).toBeNull();
      expect(extractCuidTimestamp('x123456789012345678901234')).toBeNull();
    });

    it('returns null for wrong length', () => {
      expect(extractCuidTimestamp('c1234')).toBeNull();
    });
  });

  describe('extractTimestampIdTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-01-15T10:00:00.000Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('extracts timestamp from timestamp ID', () => {
      const id = timestampId();
      const date = extractTimestampIdTime(id);
      expect(date).toBeInstanceOf(Date);
      expect(date?.getTime()).toBe(new Date('2024-01-15T10:00:00.000Z').getTime());
    });

    it('returns null for invalid format', () => {
      expect(extractTimestampIdTime('invalid')).toBeNull();
      expect(extractTimestampIdTime('no-separator-here-extra')).toBeNull();
    });
  });

  describe('extractIdPrefix', () => {
    it('extracts prefix from prefixed ID', () => {
      expect(extractIdPrefix('test_abc123')).toBe('test');
      expect(extractIdPrefix('inst_xyz789')).toBe('inst');
    });

    it('returns null for non-prefixed ID', () => {
      expect(extractIdPrefix('nounderscore')).toBeNull();
    });
  });

  describe('isUuidFormat', () => {
    it('returns true for valid UUID v4', () => {
      expect(isUuidFormat('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
      expect(isUuidFormat('F47AC10B-58CC-4372-A567-0E02B2C3D479')).toBe(true);
    });

    it('returns false for invalid UUID', () => {
      expect(isUuidFormat('not-a-uuid')).toBe(false);
      expect(isUuidFormat('550e8400-e29b-31d4-a716-446655440000')).toBe(false); // v3
    });
  });

  describe('isCuidFormat', () => {
    it('returns true for valid CUID', () => {
      expect(isCuidFormat('cjld2cjxh0000qzrmn831i7rn')).toBe(true);
    });

    it('returns false for invalid CUID', () => {
      expect(isCuidFormat('not-a-cuid')).toBe(false);
      expect(isCuidFormat('xjld2cjxh0000qzrmn831i7rn')).toBe(false);
    });
  });

  describe('isNanoidFormat', () => {
    it('returns true for valid nanoid', () => {
      const id = nanoid();
      expect(isNanoidFormat(id)).toBe(true);
    });

    it('checks custom size', () => {
      const id = nanoid(10);
      expect(isNanoidFormat(id, 10)).toBe(true);
      expect(isNanoidFormat(id, 21)).toBe(false);
    });
  });

  describe('isPrefixedIdFormat', () => {
    it('returns true for prefixed ID', () => {
      expect(isPrefixedIdFormat('test_abc123')).toBe(true);
      expect(isPrefixedIdFormat('inst_xyz')).toBe(true);
    });

    it('checks specific prefix', () => {
      expect(isPrefixedIdFormat('test_abc123', 'test')).toBe(true);
      expect(isPrefixedIdFormat('test_abc123', 'other')).toBe(false);
    });

    it('returns false for non-prefixed ID', () => {
      expect(isPrefixedIdFormat('nounderscore')).toBe(false);
    });
  });

  describe('Entity ID Generators', () => {
    it('instanceId generates prefixed ID', () => {
      const id = instanceId();
      expect(id.startsWith('inst_')).toBe(true);
      expect(isPrefixedIdFormat(id, 'inst')).toBe(true);
    });

    it('agentId generates prefixed ID', () => {
      const id = agentId();
      expect(id.startsWith('agent_')).toBe(true);
      expect(isPrefixedIdFormat(id, 'agent')).toBe(true);
    });

    it('artifactId generates prefixed ID', () => {
      const id = artifactId();
      expect(id.startsWith('art_')).toBe(true);
      expect(isPrefixedIdFormat(id, 'art')).toBe(true);
    });

    it('sessionId generates prefixed ID', () => {
      const id = sessionId();
      expect(id.startsWith('sess_')).toBe(true);
      expect(isPrefixedIdFormat(id, 'sess')).toBe(true);
    });

    it('requestId generates prefixed ID', () => {
      const id = requestId();
      expect(id.startsWith('req_')).toBe(true);
      expect(isPrefixedIdFormat(id, 'req')).toBe(true);
    });
  });
});
