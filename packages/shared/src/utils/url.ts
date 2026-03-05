/**
 * URL manipulation utilities
 */

// ============================================
// URL Parsing
// ============================================

/**
 * Parse a URL string into components
 */
export function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/**
 * Check if a string is a valid URL
 */
export function isValidUrlString(url: string): boolean {
  return parseUrl(url) !== null;
}

/**
 * Get the protocol from a URL (e.g., 'https:')
 */
export function getProtocol(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.protocol ?? null;
}

/**
 * Get the hostname from a URL
 */
export function getHostname(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.hostname ?? null;
}

/**
 * Get the port from a URL
 */
export function getPort(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.port || null;
}

/**
 * Get the pathname from a URL
 */
export function getPathname(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.pathname ?? null;
}

/**
 * Get the search/query string from a URL (includes '?')
 */
export function getSearch(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.search || null;
}

/**
 * Get the hash/fragment from a URL (includes '#')
 */
export function getHash(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.hash || null;
}

/**
 * Get the origin from a URL (protocol + hostname + port)
 */
export function getOrigin(url: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.origin ?? null;
}

// ============================================
// Query String Manipulation
// ============================================

/**
 * Parse query string into object
 */
export function parseQueryString(queryString: string): Record<string, string> {
  const query = queryString.startsWith('?') ? queryString.slice(1) : queryString;
  if (!query) return {};

  const params = new URLSearchParams(query);
  const result: Record<string, string> = {};

  params.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}

/**
 * Build query string from object
 */
export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }

  const result = searchParams.toString();
  return result ? `?${result}` : '';
}

/**
 * Get a single query parameter value from a URL
 */
export function getQueryParam(url: string, param: string): string | null {
  const parsed = parseUrl(url);
  return parsed?.searchParams.get(param) ?? null;
}

/**
 * Get all values for a query parameter (for arrays)
 */
export function getQueryParamAll(url: string, param: string): string[] {
  const parsed = parseUrl(url);
  return parsed?.searchParams.getAll(param) ?? [];
}

/**
 * Check if a URL has a specific query parameter
 */
export function hasQueryParam(url: string, param: string): boolean {
  const parsed = parseUrl(url);
  return parsed?.searchParams.has(param) ?? false;
}

/**
 * Add or update a query parameter in a URL
 */
export function setQueryParam(url: string, param: string, value: string): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  parsed.searchParams.set(param, value);
  return parsed.toString();
}

/**
 * Add multiple query parameters to a URL
 */
export function setQueryParams(url: string, params: Record<string, string>): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  for (const [key, value] of Object.entries(params)) {
    parsed.searchParams.set(key, value);
  }

  return parsed.toString();
}

/**
 * Remove a query parameter from a URL
 */
export function removeQueryParam(url: string, param: string): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  parsed.searchParams.delete(param);
  return parsed.toString();
}

/**
 * Remove multiple query parameters from a URL
 */
export function removeQueryParams(url: string, params: string[]): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  for (const param of params) {
    parsed.searchParams.delete(param);
  }

  return parsed.toString();
}

/**
 * Clear all query parameters from a URL
 */
export function clearQueryParams(url: string): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  parsed.search = '';
  return parsed.toString();
}

// ============================================
// URL Building
// ============================================

export interface UrlComponents {
  protocol?: string;
  hostname?: string;
  port?: string | number;
  pathname?: string;
  search?: string | Record<string, unknown>;
  hash?: string;
}

/**
 * Build a URL from components
 */
export function buildUrl(base: string, components: Partial<UrlComponents> = {}): string {
  const parsed = parseUrl(base);
  if (!parsed) return base;

  if (components.protocol) {
    parsed.protocol = components.protocol;
  }

  if (components.hostname) {
    parsed.hostname = components.hostname;
  }

  if (components.port !== undefined) {
    parsed.port = String(components.port);
  }

  if (components.pathname) {
    parsed.pathname = components.pathname;
  }

  if (components.search) {
    if (typeof components.search === 'string') {
      parsed.search = components.search.startsWith('?')
        ? components.search
        : `?${components.search}`;
    } else {
      parsed.search = buildQueryString(components.search);
    }
  }

  if (components.hash) {
    parsed.hash = components.hash.startsWith('#') ? components.hash : `#${components.hash}`;
  }

  return parsed.toString();
}

/**
 * Join URL path segments
 */
export function joinPath(...segments: string[]): string {
  return segments
    .map((segment, index) => {
      // Remove leading slash except for first segment
      if (index > 0 && segment.startsWith('/')) {
        segment = segment.slice(1);
      }
      // Remove trailing slash except for last segment
      if (index < segments.length - 1 && segment.endsWith('/')) {
        segment = segment.slice(0, -1);
      }
      return segment;
    })
    .filter(Boolean)
    .join('/');
}

/**
 * Join a base URL with a path
 */
export function joinUrl(base: string, ...paths: string[]): string {
  const parsed = parseUrl(base);
  if (!parsed) return joinPath(base, ...paths);

  const basePath = parsed.pathname.endsWith('/') ? parsed.pathname.slice(0, -1) : parsed.pathname;
  const joinedPath = joinPath(basePath, ...paths);

  parsed.pathname = joinedPath;
  return parsed.toString();
}

// ============================================
// URL Encoding/Decoding
// ============================================

/**
 * Encode a URI component
 */
export function encodeUrlComponent(str: string): string {
  return encodeURIComponent(str);
}

/**
 * Decode a URI component
 */
export function decodeUrlComponent(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

/**
 * Encode an entire URI (preserving special URL characters)
 */
export function encodeUrl(url: string): string {
  return encodeURI(url);
}

/**
 * Decode an entire URI
 */
export function decodeUrl(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

// ============================================
// URL Comparison
// ============================================

/**
 * Check if two URLs have the same origin
 */
export function isSameOrigin(url1: string, url2: string): boolean {
  const origin1 = getOrigin(url1);
  const origin2 = getOrigin(url2);
  return origin1 !== null && origin1 === origin2;
}

/**
 * Check if a URL is absolute
 */
export function isAbsoluteUrl(url: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(url);
}

/**
 * Check if a URL is relative
 */
export function isRelativeUrl(url: string): boolean {
  return !isAbsoluteUrl(url);
}

/**
 * Normalize a URL (lowercase protocol and hostname, remove default ports)
 */
export function normalizeUrl(url: string): string {
  const parsed = parseUrl(url);
  if (!parsed) return url;

  // Remove default ports
  if (
    (parsed.protocol === 'http:' && parsed.port === '80') ||
    (parsed.protocol === 'https:' && parsed.port === '443')
  ) {
    parsed.port = '';
  }

  // Sort query parameters for consistent comparison
  const params = Array.from(parsed.searchParams.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  parsed.search = '';
  params.forEach(([key, value]) => parsed.searchParams.append(key, value));

  // Remove trailing slash from pathname (except for root)
  if (parsed.pathname !== '/' && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }

  return parsed.toString();
}

/**
 * Check if two URLs are equal (normalized comparison)
 */
export function areUrlsEqual(url1: string, url2: string): boolean {
  return normalizeUrl(url1) === normalizeUrl(url2);
}

// ============================================
// URL Extraction
// ============================================

/**
 * Extract path segments from a URL
 */
export function getPathSegments(url: string): string[] {
  const pathname = getPathname(url);
  if (!pathname) return [];

  return pathname.split('/').filter(Boolean);
}

/**
 * Get the filename from a URL path
 */
export function getFilename(url: string): string | null {
  const segments = getPathSegments(url);
  const last = segments[segments.length - 1];
  return last && last.includes('.') ? last : null;
}

/**
 * Get the file extension from a URL
 */
export function getFileExtension(url: string): string | null {
  const filename = getFilename(url);
  if (!filename) return null;

  const lastDot = filename.lastIndexOf('.');
  return lastDot >= 0 ? filename.slice(lastDot + 1) : null;
}

/**
 * Extract all URLs from a string
 */
export function extractUrls(text: string): string[] {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
  return text.match(urlRegex) || [];
}
