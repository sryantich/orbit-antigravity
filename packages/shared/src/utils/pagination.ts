/**
 * Pagination utilities for API responses
 */

import { Limits } from '../constants/index.js';

// ============================================
// Types
// ============================================

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CursorPaginationParams {
  cursor?: string;
  limit?: number;
  direction?: 'forward' | 'backward';
}

export interface CursorPaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
  previousCursor: string | null;
  hasMore: boolean;
}

// ============================================
// Offset-based Pagination
// ============================================

/**
 * Normalize pagination parameters with defaults
 */
export function normalizePaginationParams(params: PaginationParams): Required<PaginationParams> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(
    Limits.MAX_PAGE_SIZE,
    Math.max(1, params.pageSize ?? Limits.DEFAULT_PAGE_SIZE)
  );
  return { page, pageSize };
}

/**
 * Calculate offset from page and page size
 */
export function calculateOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

/**
 * Calculate total pages from total items and page size
 */
export function calculateTotalPages(total: number, pageSize: number): number {
  return Math.ceil(total / pageSize);
}

/**
 * Create a paginated result
 */
export function createPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  pageSize: number
): PaginatedResult<T> {
  const totalPages = calculateTotalPages(total, pageSize);
  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

/**
 * Create an empty paginated result
 */
export function createEmptyPaginatedResult<T>(
  page: number = 1,
  pageSize: number = Limits.DEFAULT_PAGE_SIZE
): PaginatedResult<T> {
  return {
    data: [],
    total: 0,
    page,
    pageSize,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  };
}

/**
 * Paginate an array in memory
 */
export function paginateArray<T>(array: T[], params: PaginationParams): PaginatedResult<T> {
  const { page, pageSize } = normalizePaginationParams(params);
  const offset = calculateOffset(page, pageSize);
  const data = array.slice(offset, offset + pageSize);
  return createPaginatedResult(data, array.length, page, pageSize);
}

// ============================================
// Cursor-based Pagination
// ============================================

/**
 * Normalize cursor pagination parameters
 */
export function normalizeCursorParams(
  params: CursorPaginationParams
): Required<Omit<CursorPaginationParams, 'cursor'>> & { cursor?: string } {
  return {
    cursor: params.cursor,
    limit: Math.min(Limits.MAX_PAGE_SIZE, Math.max(1, params.limit ?? Limits.DEFAULT_PAGE_SIZE)),
    direction: params.direction ?? 'forward',
  };
}

/**
 * Encode a cursor value
 */
export function encodeCursor(value: string | number | Date): string {
  const stringValue = value instanceof Date ? value.toISOString() : String(value);
  return Buffer.from(stringValue).toString('base64');
}

/**
 * Decode a cursor value
 */
export function decodeCursor(cursor: string): string {
  try {
    return Buffer.from(cursor, 'base64').toString('utf-8');
  } catch {
    return '';
  }
}

/**
 * Create a cursor-paginated result
 */
export function createCursorPaginatedResult<T>(
  data: T[],
  getNextCursor: (item: T) => string | null,
  getPreviousCursor: (item: T) => string | null,
  limit: number
): CursorPaginatedResult<T> {
  const hasMore = data.length > limit;
  const trimmedData = hasMore ? data.slice(0, limit) : data;

  return {
    data: trimmedData,
    nextCursor: trimmedData.length > 0 ? getNextCursor(trimmedData[trimmedData.length - 1]) : null,
    previousCursor: trimmedData.length > 0 ? getPreviousCursor(trimmedData[0]) : null,
    hasMore,
  };
}

// ============================================
// Page Info Utilities
// ============================================

/**
 * Get page numbers for pagination UI
 * Returns array of page numbers with ellipsis (-1) for gaps
 */
export function getPageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number = 7
): number[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: number[] = [];
  const halfVisible = Math.floor((maxVisible - 3) / 2);

  // Always show first page
  pages.push(1);

  if (currentPage <= halfVisible + 2) {
    // Near start: show first pages, then ellipsis, then last
    for (let i = 2; i <= maxVisible - 2; i++) {
      pages.push(i);
    }
    pages.push(-1); // ellipsis
    pages.push(totalPages);
  } else if (currentPage >= totalPages - halfVisible - 1) {
    // Near end: show first, ellipsis, then last pages
    pages.push(-1); // ellipsis
    for (let i = totalPages - (maxVisible - 3); i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Middle: show first, ellipsis, current area, ellipsis, last
    pages.push(-1); // ellipsis
    for (let i = currentPage - halfVisible; i <= currentPage + halfVisible; i++) {
      pages.push(i);
    }
    pages.push(-1); // ellipsis
    pages.push(totalPages);
  }

  return pages;
}

/**
 * Calculate which items are being shown (e.g., "Showing 1-20 of 100")
 */
export function getItemRange(
  page: number,
  pageSize: number,
  total: number
): { start: number; end: number; total: number } {
  const start = Math.min((page - 1) * pageSize + 1, total);
  const end = Math.min(page * pageSize, total);
  return { start, end, total };
}

/**
 * Format item range as string
 */
export function formatItemRange(page: number, pageSize: number, total: number): string {
  const { start, end } = getItemRange(page, pageSize, total);
  if (total === 0) {
    return 'No items';
  }
  return `Showing ${start}-${end} of ${total}`;
}

// ============================================
// Query String Helpers
// ============================================

/**
 * Parse pagination params from query string
 */
export function parsePaginationFromQuery(query: Record<string, unknown>): PaginationParams {
  const page = typeof query.page === 'string' ? parseInt(query.page, 10) : undefined;
  const pageSize = typeof query.pageSize === 'string' ? parseInt(query.pageSize, 10) : undefined;

  return {
    page: Number.isFinite(page) ? page : undefined,
    pageSize: Number.isFinite(pageSize) ? pageSize : undefined,
  };
}

/**
 * Build query string from pagination params
 */
export function buildPaginationQuery(params: PaginationParams): string {
  const { page, pageSize } = normalizePaginationParams(params);
  const searchParams = new URLSearchParams();
  searchParams.set('page', String(page));
  searchParams.set('pageSize', String(pageSize));
  return searchParams.toString();
}

/**
 * Parse cursor pagination params from query string
 */
export function parseCursorFromQuery(query: Record<string, unknown>): CursorPaginationParams {
  return {
    cursor: typeof query.cursor === 'string' ? query.cursor : undefined,
    limit: typeof query.limit === 'string' ? parseInt(query.limit, 10) : undefined,
    direction:
      query.direction === 'backward'
        ? 'backward'
        : query.direction === 'forward'
          ? 'forward'
          : undefined,
  };
}
