import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createHttpError,
  isHttpError,
  getHttpErrorMessage,
  buildHeaders,
  serializeBody,
  parseHeaders,
  buildUrl,
  addQueryParams,
  createTimeoutController,
  httpRequest,
  HttpClient,
  createHttpClient,
  get,
  post,
  put,
  del,
} from './http';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Helper to create mock Response
function createMockResponse(
  body: unknown,
  options: { status?: number; statusText?: string; headers?: Record<string, string> } = {}
): Response {
  const { status = 200, statusText = 'OK', headers = {} } = options;

  const headersObj = new Headers({
    'content-type': 'application/json',
    ...headers,
  });

  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    headers: headersObj,
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(typeof body === 'string' ? body : JSON.stringify(body)),
  } as unknown as Response;
}

describe('HTTP Utilities', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('createHttpError', () => {
    it('creates error with all fields', () => {
      const cause = new Error('original');
      const error = createHttpError('HTTP_ERROR', 'Not found', 404, cause);

      expect(error.code).toBe('HTTP_ERROR');
      expect(error.message).toBe('Not found');
      expect(error.status).toBe(404);
      expect(error.cause).toBe(cause);
    });

    it('creates error without optional fields', () => {
      const error = createHttpError('NETWORK_ERROR', 'Connection failed');

      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Connection failed');
      expect(error.status).toBeUndefined();
      expect(error.cause).toBeUndefined();
    });
  });

  describe('isHttpError', () => {
    it('returns true for HTTP errors', () => {
      const error = createHttpError('TIMEOUT', 'Timed out');
      expect(isHttpError(error)).toBe(true);
    });

    it('returns false for regular errors', () => {
      expect(isHttpError(new Error('test'))).toBe(false);
    });

    it('returns false for non-objects', () => {
      expect(isHttpError('error')).toBe(false);
      expect(isHttpError(null)).toBe(false);
      expect(isHttpError(undefined)).toBe(false);
    });
  });

  describe('getHttpErrorMessage', () => {
    it('gets message from HTTP error', () => {
      const error = createHttpError('NETWORK_ERROR', 'Connection failed');
      expect(getHttpErrorMessage(error)).toBe('Connection failed');
    });

    it('gets message from Error', () => {
      expect(getHttpErrorMessage(new Error('test error'))).toBe('test error');
    });

    it('converts unknown to string', () => {
      expect(getHttpErrorMessage('string error')).toBe('string error');
      expect(getHttpErrorMessage(123)).toBe('123');
    });
  });

  describe('buildHeaders', () => {
    it('returns empty headers when no body', () => {
      const headers = buildHeaders();
      expect(headers).toEqual({});
    });

    it('adds content-type for JSON body', () => {
      const headers = buildHeaders(undefined, { data: 'test' });
      expect(headers['Content-Type']).toBe('application/json');
    });

    it('preserves existing content-type', () => {
      const headers = buildHeaders({ 'Content-Type': 'text/plain' }, { data: 'test' });
      expect(headers['Content-Type']).toBe('text/plain');
    });

    it('preserves lowercase content-type', () => {
      const headers = buildHeaders({ 'content-type': 'text/plain' }, { data: 'test' });
      expect(headers['content-type']).toBe('text/plain');
      expect(headers['Content-Type']).toBeUndefined();
    });

    it('merges provided headers', () => {
      const headers = buildHeaders({ Authorization: 'Bearer token' });
      expect(headers.Authorization).toBe('Bearer token');
    });
  });

  describe('serializeBody', () => {
    it('returns undefined for undefined', () => {
      expect(serializeBody(undefined)).toBeUndefined();
    });

    it('returns undefined for null', () => {
      expect(serializeBody(null)).toBeUndefined();
    });

    it('returns string as-is', () => {
      expect(serializeBody('hello')).toBe('hello');
    });

    it('serializes objects to JSON', () => {
      expect(serializeBody({ a: 1 })).toBe('{"a":1}');
    });

    it('serializes arrays to JSON', () => {
      expect(serializeBody([1, 2, 3])).toBe('[1,2,3]');
    });

    it('returns FormData as-is', () => {
      const formData = new FormData();
      expect(serializeBody(formData)).toBe(formData);
    });

    it('returns URLSearchParams as-is', () => {
      const params = new URLSearchParams();
      expect(serializeBody(params)).toBe(params);
    });
  });

  describe('parseHeaders', () => {
    it('converts Headers to record', () => {
      const headers = new Headers({
        'Content-Type': 'application/json',
        'X-Custom': 'value',
      });
      const result = parseHeaders(headers);
      expect(result['content-type']).toBe('application/json');
      expect(result['x-custom']).toBe('value');
    });
  });

  describe('buildUrl', () => {
    it('returns path when no base URL', () => {
      expect(buildUrl(undefined, '/api/users')).toBe('/api/users');
    });

    it('joins base and path', () => {
      expect(buildUrl('https://api.example.com', '/users')).toBe('https://api.example.com/users');
    });

    it('handles trailing slash on base', () => {
      expect(buildUrl('https://api.example.com/', '/users')).toBe('https://api.example.com/users');
    });

    it('handles missing leading slash on path', () => {
      expect(buildUrl('https://api.example.com', 'users')).toBe('https://api.example.com/users');
    });
  });

  describe('addQueryParams', () => {
    it('returns URL unchanged when no params', () => {
      expect(addQueryParams('https://api.com/users')).toBe('https://api.com/users');
      expect(addQueryParams('https://api.com/users', {})).toBe('https://api.com/users');
    });

    it('adds query params to URL', () => {
      const result = addQueryParams('https://api.com/users', { page: 1, limit: 10 });
      expect(result).toBe('https://api.com/users?page=1&limit=10');
    });

    it('appends to existing query string', () => {
      const result = addQueryParams('https://api.com/users?sort=asc', { page: 1 });
      expect(result).toBe('https://api.com/users?sort=asc&page=1');
    });

    it('skips null and undefined values', () => {
      const result = addQueryParams('https://api.com/users', {
        a: 'value',
        b: null,
        c: undefined,
      });
      expect(result).toBe('https://api.com/users?a=value');
    });
  });

  describe('createTimeoutController', () => {
    it('creates controller with cleanup', () => {
      const { controller, cleanup } = createTimeoutController(5000);
      expect(controller).toBeInstanceOf(AbortController);
      expect(typeof cleanup).toBe('function');
      cleanup();
    });

    it('aborts on timeout', async () => {
      vi.useFakeTimers();
      const { controller, cleanup } = createTimeoutController(100);

      expect(controller.signal.aborted).toBe(false);

      vi.advanceTimersByTime(150);

      expect(controller.signal.aborted).toBe(true);

      cleanup();
      vi.useRealTimers();
    });

    it('links to existing signal', () => {
      const existingController = new AbortController();
      const { controller, cleanup } = createTimeoutController(5000, existingController.signal);

      existingController.abort();
      expect(controller.signal.aborted).toBe(true);

      cleanup();
    });
  });

  describe('httpRequest', () => {
    it('makes successful GET request', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1, name: 'Test' }));

      const result = await httpRequest('https://api.com/users/1');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.status).toBe(200);
        expect(result.value.data).toEqual({ id: 1, name: 'Test' });
      }
    });

    it('makes POST request with body', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }, { status: 201 }));

      const result = await httpRequest('https://api.com/users', {
        method: 'POST',
        body: { name: 'Test' },
      });

      expect(result.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.com/users',
        expect.objectContaining({
          method: 'POST',
          body: '{"name":"Test"}',
        })
      );
    });

    it('returns error for HTTP error status', async () => {
      mockFetch.mockResolvedValueOnce(
        createMockResponse({ error: 'Not found' }, { status: 404, statusText: 'Not Found' })
      );

      const result = await httpRequest('https://api.com/users/999');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe('HTTP_ERROR');
        expect(result.error.status).toBe(404);
      }
    });

    it('handles network error', async () => {
      const networkError = new TypeError('Failed to fetch');
      mockFetch.mockRejectedValueOnce(networkError);

      const result = await httpRequest('https://api.com/users');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe('NETWORK_ERROR');
      }
    });

    it('handles abort error', async () => {
      const abortError = new DOMException('Aborted', 'AbortError');
      mockFetch.mockRejectedValueOnce(abortError);

      const result = await httpRequest('https://api.com/users');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe('ABORTED');
      }
    });
  });

  describe('HttpClient', () => {
    it('creates client with default options', () => {
      const client = new HttpClient();
      expect(client).toBeInstanceOf(HttpClient);
    });

    it('makes request with base URL', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ data: 'test' }));

      const client = new HttpClient({ baseUrl: 'https://api.example.com' });
      await client.get('/users');

      expect(mockFetch).toHaveBeenCalledWith('https://api.example.com/users', expect.any(Object));
    });

    it('includes default headers', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}));

      const client = new HttpClient({
        defaultHeaders: { 'X-API-Key': 'key123' },
      });
      await client.get('/users');

      expect(mockFetch).toHaveBeenCalledWith(
        '/users',
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-API-Key': 'key123' }),
        })
      );
    });

    it('get method works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ users: [] }));

      const client = createHttpClient();
      const result = await client.get('/users');

      expect(result.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith('/users', expect.objectContaining({ method: 'GET' }));
    });

    it('post method works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }));

      const client = createHttpClient();
      await client.post('/users', { name: 'Test' });

      expect(mockFetch).toHaveBeenCalledWith(
        '/users',
        expect.objectContaining({
          method: 'POST',
          body: '{"name":"Test"}',
        })
      );
    });

    it('put method works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }));

      const client = createHttpClient();
      await client.put('/users/1', { name: 'Updated' });

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'PUT' })
      );
    });

    it('patch method works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }));

      const client = createHttpClient();
      await client.patch('/users/1', { name: 'Patched' });

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'PATCH' })
      );
    });

    it('delete method works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}, { status: 204 }));

      const client = createHttpClient();
      await client.delete('/users/1');

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'DELETE' })
      );
    });

    it('head method works', async () => {
      mockFetch.mockResolvedValueOnce(
        createMockResponse({}, { headers: { 'content-length': '100' } })
      );

      const client = createHttpClient();
      await client.head('/users');

      expect(mockFetch).toHaveBeenCalledWith('/users', expect.objectContaining({ method: 'HEAD' }));
    });

    it('withHeaders creates new client with merged headers', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}));

      const client = createHttpClient({ defaultHeaders: { 'X-Base': 'base' } });
      const newClient = client.withHeaders({ 'X-New': 'new' });
      await newClient.get('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        '/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Base': 'base',
            'X-New': 'new',
          }),
        })
      );
    });

    it('withAuth creates client with authorization header', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}));

      const client = createHttpClient().withAuth('token123');
      await client.get('/protected');

      expect(mockFetch).toHaveBeenCalledWith(
        '/protected',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token123',
          }),
        })
      );
    });

    it('withAuth supports Basic auth', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}));

      const client = createHttpClient().withAuth('credentials', 'Basic');
      await client.get('/protected');

      expect(mockFetch).toHaveBeenCalledWith(
        '/protected',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Basic credentials',
          }),
        })
      );
    });

    it('withTimeout creates client with timeout', () => {
      const client = createHttpClient().withTimeout(5000);
      expect(client).toBeInstanceOf(HttpClient);
    });
  });

  describe('Convenience Functions', () => {
    it('get function works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ data: 'test' }));

      const result = await get('https://api.com/test');

      expect(result.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.com/test',
        expect.objectContaining({ method: 'GET' })
      );
    });

    it('post function works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }));

      const result = await post('https://api.com/test', { data: 'test' });

      expect(result.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.com/test',
        expect.objectContaining({ method: 'POST' })
      );
    });

    it('put function works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({ id: 1 }));

      const result = await put('https://api.com/test', { data: 'test' });

      expect(result.ok).toBe(true);
    });

    it('del function works', async () => {
      mockFetch.mockResolvedValueOnce(createMockResponse({}));

      const result = await del('https://api.com/test');

      expect(result.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.com/test',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });
});
