import { describe, it, expect } from 'vitest';
import {
  parseUrl,
  isValidUrlString,
  getProtocol,
  getHostname,
  getPort,
  getPathname,
  getSearch,
  getHash,
  getOrigin,
  parseQueryString,
  buildQueryString,
  getQueryParam,
  getQueryParamAll,
  hasQueryParam,
  setQueryParam,
  setQueryParams,
  removeQueryParam,
  removeQueryParams,
  clearQueryParams,
  buildUrl,
  joinPath,
  joinUrl,
  encodeUrlComponent,
  decodeUrlComponent,
  encodeUrl,
  decodeUrl,
  isSameOrigin,
  isAbsoluteUrl,
  isRelativeUrl,
  normalizeUrl,
  areUrlsEqual,
  getPathSegments,
  getFilename,
  getFileExtension,
  extractUrls,
} from './url';

describe('URL Utilities', () => {
  const testUrl = 'https://example.com:8080/path/to/page?foo=bar&baz=qux#section';

  describe('URL Parsing', () => {
    it('parseUrl parses valid URLs', () => {
      const parsed = parseUrl(testUrl);
      expect(parsed).not.toBeNull();
      expect(parsed?.hostname).toBe('example.com');
    });

    it('parseUrl returns null for invalid URLs', () => {
      expect(parseUrl('not-a-url')).toBeNull();
    });

    it('isValidUrlString validates URLs', () => {
      expect(isValidUrlString('https://example.com')).toBe(true);
      expect(isValidUrlString('not-a-url')).toBe(false);
    });

    it('getProtocol extracts protocol', () => {
      expect(getProtocol(testUrl)).toBe('https:');
      expect(getProtocol('http://example.com')).toBe('http:');
    });

    it('getHostname extracts hostname', () => {
      expect(getHostname(testUrl)).toBe('example.com');
    });

    it('getPort extracts port', () => {
      expect(getPort(testUrl)).toBe('8080');
      expect(getPort('https://example.com')).toBeNull();
    });

    it('getPathname extracts pathname', () => {
      expect(getPathname(testUrl)).toBe('/path/to/page');
    });

    it('getSearch extracts search string', () => {
      expect(getSearch(testUrl)).toBe('?foo=bar&baz=qux');
      expect(getSearch('https://example.com')).toBeNull();
    });

    it('getHash extracts hash', () => {
      expect(getHash(testUrl)).toBe('#section');
      expect(getHash('https://example.com')).toBeNull();
    });

    it('getOrigin extracts origin', () => {
      expect(getOrigin(testUrl)).toBe('https://example.com:8080');
    });
  });

  describe('Query String Manipulation', () => {
    it('parseQueryString parses query strings', () => {
      expect(parseQueryString('?foo=bar&baz=qux')).toEqual({ foo: 'bar', baz: 'qux' });
      expect(parseQueryString('foo=bar')).toEqual({ foo: 'bar' });
      expect(parseQueryString('')).toEqual({});
    });

    it('buildQueryString builds query strings', () => {
      expect(buildQueryString({ foo: 'bar', baz: 123 })).toBe('?foo=bar&baz=123');
      expect(buildQueryString({})).toBe('');
      expect(buildQueryString({ a: null, b: undefined, c: 'value' })).toBe('?c=value');
    });

    it('getQueryParam gets single parameter', () => {
      expect(getQueryParam(testUrl, 'foo')).toBe('bar');
      expect(getQueryParam(testUrl, 'missing')).toBeNull();
    });

    it('getQueryParamAll gets all parameter values', () => {
      const url = 'https://example.com?tag=a&tag=b&tag=c';
      expect(getQueryParamAll(url, 'tag')).toEqual(['a', 'b', 'c']);
    });

    it('hasQueryParam checks parameter existence', () => {
      expect(hasQueryParam(testUrl, 'foo')).toBe(true);
      expect(hasQueryParam(testUrl, 'missing')).toBe(false);
    });

    it('setQueryParam sets parameter', () => {
      const result = setQueryParam('https://example.com', 'foo', 'bar');
      expect(result).toBe('https://example.com/?foo=bar');
    });

    it('setQueryParams sets multiple parameters', () => {
      const result = setQueryParams('https://example.com', { a: '1', b: '2' });
      expect(result).toContain('a=1');
      expect(result).toContain('b=2');
    });

    it('removeQueryParam removes parameter', () => {
      const result = removeQueryParam(testUrl, 'foo');
      expect(getQueryParam(result, 'foo')).toBeNull();
      expect(getQueryParam(result, 'baz')).toBe('qux');
    });

    it('removeQueryParams removes multiple parameters', () => {
      const result = removeQueryParams(testUrl, ['foo', 'baz']);
      expect(getSearch(result)).toBeNull();
    });

    it('clearQueryParams removes all parameters', () => {
      const result = clearQueryParams(testUrl);
      expect(getSearch(result)).toBeNull();
    });
  });

  describe('URL Building', () => {
    it('buildUrl modifies URL components', () => {
      const result = buildUrl('https://example.com', {
        pathname: '/new/path',
        search: { key: 'value' },
      });
      expect(result).toContain('/new/path');
      expect(result).toContain('key=value');
    });

    it('buildUrl handles search as string', () => {
      const result = buildUrl('https://example.com', { search: 'foo=bar' });
      expect(result).toContain('?foo=bar');
    });

    it('joinPath joins path segments', () => {
      expect(joinPath('a', 'b', 'c')).toBe('a/b/c');
      expect(joinPath('/a/', '/b/', '/c/')).toBe('/a/b/c/');
      expect(joinPath('', 'a', '', 'b')).toBe('a/b');
    });

    it('joinUrl joins base URL with paths', () => {
      expect(joinUrl('https://example.com', 'api', 'users')).toBe('https://example.com/api/users');
      expect(joinUrl('https://example.com/base/', 'path')).toBe('https://example.com/base/path');
    });
  });

  describe('URL Encoding/Decoding', () => {
    it('encodeUrlComponent encodes special characters', () => {
      expect(encodeUrlComponent('hello world')).toBe('hello%20world');
      expect(encodeUrlComponent('a=b&c=d')).toBe('a%3Db%26c%3Dd');
    });

    it('decodeUrlComponent decodes encoded strings', () => {
      expect(decodeUrlComponent('hello%20world')).toBe('hello world');
      expect(decodeUrlComponent('invalid%')).toBe('invalid%');
    });

    it('encodeUrl encodes URLs preserving structure', () => {
      expect(encodeUrl('https://example.com/path with spaces')).toBe(
        'https://example.com/path%20with%20spaces'
      );
    });

    it('decodeUrl decodes URLs', () => {
      expect(decodeUrl('https://example.com/path%20decoded')).toBe(
        'https://example.com/path decoded'
      );
    });
  });

  describe('URL Comparison', () => {
    it('isSameOrigin compares origins', () => {
      expect(isSameOrigin('https://example.com/a', 'https://example.com/b')).toBe(true);
      expect(isSameOrigin('https://example.com', 'https://other.com')).toBe(false);
      expect(isSameOrigin('http://example.com', 'https://example.com')).toBe(false);
    });

    it('isAbsoluteUrl checks for absolute URLs', () => {
      expect(isAbsoluteUrl('https://example.com')).toBe(true);
      expect(isAbsoluteUrl('http://example.com')).toBe(true);
      expect(isAbsoluteUrl('ftp://files.example.com')).toBe(true);
      expect(isAbsoluteUrl('/path/to/page')).toBe(false);
      expect(isAbsoluteUrl('relative/path')).toBe(false);
    });

    it('isRelativeUrl checks for relative URLs', () => {
      expect(isRelativeUrl('/path/to/page')).toBe(true);
      expect(isRelativeUrl('relative/path')).toBe(true);
      expect(isRelativeUrl('https://example.com')).toBe(false);
    });

    it('normalizeUrl normalizes URLs', () => {
      expect(normalizeUrl('HTTP://EXAMPLE.COM/')).toContain('example.com');
      expect(normalizeUrl('https://example.com:443')).toBe('https://example.com/');
      expect(normalizeUrl('http://example.com:80')).toBe('http://example.com/');
    });

    it('areUrlsEqual compares normalized URLs', () => {
      expect(areUrlsEqual('https://example.com/', 'https://example.com')).toBe(true);
      expect(areUrlsEqual('https://example.com?b=2&a=1', 'https://example.com?a=1&b=2')).toBe(true);
    });
  });

  describe('URL Extraction', () => {
    it('getPathSegments extracts path segments', () => {
      expect(getPathSegments('https://example.com/a/b/c')).toEqual(['a', 'b', 'c']);
      expect(getPathSegments('https://example.com/')).toEqual([]);
    });

    it('getFilename extracts filename', () => {
      expect(getFilename('https://example.com/path/file.txt')).toBe('file.txt');
      expect(getFilename('https://example.com/path/')).toBeNull();
    });

    it('getFileExtension extracts extension', () => {
      expect(getFileExtension('https://example.com/file.txt')).toBe('txt');
      expect(getFileExtension('https://example.com/file.tar.gz')).toBe('gz');
      expect(getFileExtension('https://example.com/noext')).toBeNull();
    });

    it('extractUrls extracts URLs from text', () => {
      const text = 'Visit https://example.com and http://test.org for more info';
      const urls = extractUrls(text);
      expect(urls).toContain('https://example.com');
      expect(urls).toContain('http://test.org');
    });
  });
});
