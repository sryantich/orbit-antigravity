import { describe, it, expect } from 'vitest';
import {
  normalizePaginationParams,
  calculateOffset,
  calculateTotalPages,
  createPaginatedResult,
  createEmptyPaginatedResult,
  paginateArray,
  normalizeCursorParams,
  encodeCursor,
  decodeCursor,
  createCursorPaginatedResult,
  getPageNumbers,
  getItemRange,
  formatItemRange,
  parsePaginationFromQuery,
  buildPaginationQuery,
  parseCursorFromQuery,
} from './pagination';
import { Limits } from '../constants/index';

describe('Pagination Utilities', () => {
  describe('normalizePaginationParams', () => {
    it('uses defaults for missing params', () => {
      const result = normalizePaginationParams({});
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(Limits.DEFAULT_PAGE_SIZE);
    });

    it('uses provided values', () => {
      const result = normalizePaginationParams({ page: 3, pageSize: 50 });
      expect(result.page).toBe(3);
      expect(result.pageSize).toBe(50);
    });

    it('enforces minimum page of 1', () => {
      const result = normalizePaginationParams({ page: 0 });
      expect(result.page).toBe(1);
    });

    it('enforces maximum page size', () => {
      const result = normalizePaginationParams({ pageSize: 1000 });
      expect(result.pageSize).toBe(Limits.MAX_PAGE_SIZE);
    });

    it('enforces minimum page size of 1', () => {
      const result = normalizePaginationParams({ pageSize: 0 });
      expect(result.pageSize).toBe(1);
    });
  });

  describe('calculateOffset', () => {
    it('calculates offset for first page', () => {
      expect(calculateOffset(1, 20)).toBe(0);
    });

    it('calculates offset for subsequent pages', () => {
      expect(calculateOffset(2, 20)).toBe(20);
      expect(calculateOffset(3, 20)).toBe(40);
      expect(calculateOffset(5, 10)).toBe(40);
    });
  });

  describe('calculateTotalPages', () => {
    it('calculates total pages', () => {
      expect(calculateTotalPages(100, 20)).toBe(5);
      expect(calculateTotalPages(101, 20)).toBe(6);
      expect(calculateTotalPages(0, 20)).toBe(0);
    });
  });

  describe('createPaginatedResult', () => {
    it('creates paginated result', () => {
      const result = createPaginatedResult(['a', 'b', 'c'], 10, 1, 3);
      expect(result.data).toEqual(['a', 'b', 'c']);
      expect(result.total).toBe(10);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(3);
      expect(result.totalPages).toBe(4);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPreviousPage).toBe(false);
    });

    it('calculates hasNextPage correctly', () => {
      const result = createPaginatedResult(['a'], 3, 3, 1);
      expect(result.hasNextPage).toBe(false);
    });

    it('calculates hasPreviousPage correctly', () => {
      const result = createPaginatedResult(['a'], 3, 2, 1);
      expect(result.hasPreviousPage).toBe(true);
    });
  });

  describe('createEmptyPaginatedResult', () => {
    it('creates empty result with defaults', () => {
      const result = createEmptyPaginatedResult();
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPreviousPage).toBe(false);
    });
  });

  describe('paginateArray', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];

    it('paginates first page', () => {
      const result = paginateArray(items, { page: 1, pageSize: 3 });
      expect(result.data).toEqual(['a', 'b', 'c']);
      expect(result.total).toBe(10);
      expect(result.hasNextPage).toBe(true);
    });

    it('paginates middle page', () => {
      const result = paginateArray(items, { page: 2, pageSize: 3 });
      expect(result.data).toEqual(['d', 'e', 'f']);
    });

    it('paginates last page', () => {
      const result = paginateArray(items, { page: 4, pageSize: 3 });
      expect(result.data).toEqual(['j']);
      expect(result.hasNextPage).toBe(false);
    });

    it('handles empty array', () => {
      const result = paginateArray([], { page: 1, pageSize: 10 });
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('Cursor Pagination', () => {
    describe('normalizeCursorParams', () => {
      it('uses defaults for missing params', () => {
        const result = normalizeCursorParams({});
        expect(result.cursor).toBeUndefined();
        expect(result.limit).toBe(Limits.DEFAULT_PAGE_SIZE);
        expect(result.direction).toBe('forward');
      });

      it('preserves provided values', () => {
        const result = normalizeCursorParams({
          cursor: 'abc',
          limit: 50,
          direction: 'backward',
        });
        expect(result.cursor).toBe('abc');
        expect(result.limit).toBe(50);
        expect(result.direction).toBe('backward');
      });
    });

    describe('encodeCursor/decodeCursor', () => {
      it('encodes and decodes string', () => {
        const original = 'test-id-123';
        const encoded = encodeCursor(original);
        expect(encoded).not.toBe(original);
        expect(decodeCursor(encoded)).toBe(original);
      });

      it('encodes and decodes number', () => {
        const encoded = encodeCursor(12345);
        expect(decodeCursor(encoded)).toBe('12345');
      });

      it('encodes and decodes date', () => {
        const date = new Date('2024-01-15T10:30:00.000Z');
        const encoded = encodeCursor(date);
        expect(decodeCursor(encoded)).toBe('2024-01-15T10:30:00.000Z');
      });

      it('decodes partial base64 strings', () => {
        // Note: Buffer.from('base64') is lenient - it decodes what it can
        // This test verifies decodeCursor doesn't throw
        expect(() => decodeCursor('not-valid-base64!')).not.toThrow();
      });
    });

    describe('createCursorPaginatedResult', () => {
      const items = [
        { id: '1', name: 'a' },
        { id: '2', name: 'b' },
        { id: '3', name: 'c' },
      ];

      it('creates cursor paginated result', () => {
        const result = createCursorPaginatedResult(
          items,
          (item) => item.id,
          (item) => item.id,
          10
        );
        expect(result.data).toEqual(items);
        expect(result.nextCursor).toBe('3');
        expect(result.previousCursor).toBe('1');
        expect(result.hasMore).toBe(false);
      });

      it('indicates has more when data exceeds limit', () => {
        const result = createCursorPaginatedResult(
          items,
          (item) => item.id,
          (item) => item.id,
          2
        );
        expect(result.data).toHaveLength(2);
        expect(result.hasMore).toBe(true);
      });

      it('handles empty data', () => {
        const result = createCursorPaginatedResult<{ id: string }>(
          [],
          (item) => item.id,
          (item) => item.id,
          10
        );
        expect(result.data).toEqual([]);
        expect(result.nextCursor).toBeNull();
        expect(result.previousCursor).toBeNull();
      });
    });
  });

  describe('Page Numbers', () => {
    describe('getPageNumbers', () => {
      it('returns all pages when under max visible', () => {
        expect(getPageNumbers(1, 5, 7)).toEqual([1, 2, 3, 4, 5]);
      });

      it('shows ellipsis for many pages', () => {
        const pages = getPageNumbers(1, 20, 7);
        expect(pages).toContain(1);
        expect(pages).toContain(-1); // ellipsis
        expect(pages).toContain(20);
      });

      it('handles middle page', () => {
        const pages = getPageNumbers(10, 20, 7);
        expect(pages[0]).toBe(1);
        expect(pages).toContain(10); // current page
        expect(pages[pages.length - 1]).toBe(20);
      });

      it('handles near-end page', () => {
        const pages = getPageNumbers(18, 20, 7);
        expect(pages[0]).toBe(1);
        expect(pages[pages.length - 1]).toBe(20);
      });
    });

    describe('getItemRange', () => {
      it('calculates range for first page', () => {
        const range = getItemRange(1, 20, 100);
        expect(range).toEqual({ start: 1, end: 20, total: 100 });
      });

      it('calculates range for middle page', () => {
        const range = getItemRange(3, 20, 100);
        expect(range).toEqual({ start: 41, end: 60, total: 100 });
      });

      it('calculates range for last partial page', () => {
        const range = getItemRange(5, 20, 95);
        expect(range).toEqual({ start: 81, end: 95, total: 95 });
      });

      it('handles zero total', () => {
        const range = getItemRange(1, 20, 0);
        expect(range).toEqual({ start: 0, end: 0, total: 0 });
      });
    });

    describe('formatItemRange', () => {
      it('formats range string', () => {
        expect(formatItemRange(1, 20, 100)).toBe('Showing 1-20 of 100');
      });

      it('handles zero total', () => {
        expect(formatItemRange(1, 20, 0)).toBe('No items');
      });
    });
  });

  describe('Query String Helpers', () => {
    describe('parsePaginationFromQuery', () => {
      it('parses page and pageSize', () => {
        const result = parsePaginationFromQuery({ page: '2', pageSize: '50' });
        expect(result).toEqual({ page: 2, pageSize: 50 });
      });

      it('handles missing values', () => {
        const result = parsePaginationFromQuery({});
        expect(result.page).toBeUndefined();
        expect(result.pageSize).toBeUndefined();
      });

      it('handles invalid values', () => {
        const result = parsePaginationFromQuery({ page: 'abc', pageSize: 'xyz' });
        expect(result.page).toBeUndefined();
        expect(result.pageSize).toBeUndefined();
      });
    });

    describe('buildPaginationQuery', () => {
      it('builds query string', () => {
        const query = buildPaginationQuery({ page: 2, pageSize: 50 });
        expect(query).toBe('page=2&pageSize=50');
      });

      it('uses defaults for missing values', () => {
        const query = buildPaginationQuery({});
        expect(query).toContain('page=1');
      });
    });

    describe('parseCursorFromQuery', () => {
      it('parses cursor params', () => {
        const result = parseCursorFromQuery({
          cursor: 'abc123',
          limit: '50',
          direction: 'backward',
        });
        expect(result.cursor).toBe('abc123');
        expect(result.limit).toBe(50);
        expect(result.direction).toBe('backward');
      });

      it('handles missing values', () => {
        const result = parseCursorFromQuery({});
        expect(result.cursor).toBeUndefined();
        expect(result.limit).toBeUndefined();
        expect(result.direction).toBeUndefined();
      });
    });
  });
});
