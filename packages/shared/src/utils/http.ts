/**
 * HTTP client utilities with Result type integration
 */

import { type Result, ok, err } from './result';

// ============================================
// Types
// ============================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface HttpRequestOptions {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
  signal?: AbortSignal;
}

export interface HttpResponse<T = unknown> {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: T;
  ok: boolean;
}

export interface HttpError {
  code: HttpErrorCode;
  message: string;
  status?: number;
  cause?: Error;
}

export type HttpErrorCode = 'NETWORK_ERROR' | 'TIMEOUT' | 'ABORTED' | 'PARSE_ERROR' | 'HTTP_ERROR';

export interface HttpClientOptions {
  baseUrl?: string;
  defaultHeaders?: Record<string, string>;
  timeout?: number;
  requestInterceptor?: (url: string, options: HttpRequestOptions) => HttpRequestOptions;
  responseInterceptor?: <T>(response: HttpResponse<T>) => HttpResponse<T>;
}

// ============================================
// Error Helpers
// ============================================

/**
 * Create an HTTP error
 */
export function createHttpError(
  code: HttpErrorCode,
  message: string,
  status?: number,
  cause?: Error
): HttpError {
  return { code, message, status, cause };
}

/**
 * Check if an error is an HTTP error
 */
export function isHttpError(error: unknown): error is HttpError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as HttpError).code === 'string'
  );
}

/**
 * Get error message from HTTP error or unknown error
 */
export function getHttpErrorMessage(error: unknown): string {
  if (isHttpError(error)) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

// ============================================
// Request Building
// ============================================

/**
 * Build request headers with content-type
 */
export function buildHeaders(
  headers?: Record<string, string>,
  body?: unknown
): Record<string, string> {
  const result: Record<string, string> = { ...headers };

  if (body !== undefined && !result['Content-Type'] && !result['content-type']) {
    result['Content-Type'] = 'application/json';
  }

  return result;
}

/**
 * Serialize request body
 */
export function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }

  if (
    typeof body === 'string' ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof ReadableStream
  ) {
    return body as BodyInit;
  }

  return JSON.stringify(body);
}

/**
 * Parse response headers into a record
 */
export function parseHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

/**
 * Build full URL from base and path
 */
export function buildUrl(baseUrl: string | undefined, path: string): string {
  if (!baseUrl) {
    return path;
  }

  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const pathPart = path.startsWith('/') ? path : `/${path}`;

  return `${base}${pathPart}`;
}

/**
 * Add query parameters to URL
 */
export function addQueryParams(url: string, params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  if (!queryString) {
    return url;
  }

  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${queryString}`;
}

// ============================================
// Response Parsing
// ============================================

/**
 * Parse response body based on content type
 */
export async function parseResponseBody<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }

  if (contentType.includes('text/')) {
    return response.text() as unknown as Promise<T>;
  }

  // Return empty object for no content
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return {} as T;
  }

  // Default to text
  return response.text() as unknown as Promise<T>;
}

// ============================================
// Fetch with Timeout
// ============================================

/**
 * Create an AbortController with timeout
 */
export function createTimeoutController(
  timeout: number,
  existingSignal?: AbortSignal
): { controller: AbortController; cleanup: () => void } {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort(new Error('Request timeout'));
  }, timeout);

  // Link to existing signal if provided
  if (existingSignal) {
    if (existingSignal.aborted) {
      controller.abort(existingSignal.reason);
    } else {
      existingSignal.addEventListener('abort', () => {
        controller.abort(existingSignal.reason);
      });
    }
  }

  return {
    controller,
    cleanup: () => clearTimeout(timeoutId),
  };
}

// ============================================
// HTTP Client
// ============================================

/**
 * Make an HTTP request with Result type
 */
export async function httpRequest<T = unknown>(
  url: string,
  options: HttpRequestOptions = {}
): Promise<Result<HttpResponse<T>, HttpError>> {
  const { method = 'GET', headers, body, timeout, signal } = options;

  const requestHeaders = buildHeaders(headers, body);
  const requestBody = serializeBody(body);

  let timeoutCleanup: (() => void) | undefined;
  let requestSignal = signal;

  if (timeout) {
    const { controller, cleanup } = createTimeoutController(timeout, signal);
    requestSignal = controller.signal;
    timeoutCleanup = cleanup;
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal: requestSignal,
    });

    const responseHeaders = parseHeaders(response.headers);
    const data = await parseResponseBody<T>(response);

    const httpResponse: HttpResponse<T> = {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      data,
      ok: response.ok,
    };

    if (!response.ok) {
      return err(
        createHttpError(
          'HTTP_ERROR',
          `HTTP ${response.status}: ${response.statusText}`,
          response.status
        )
      );
    }

    return ok(httpResponse);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        if (error.message === 'Request timeout') {
          return err(createHttpError('TIMEOUT', 'Request timed out', undefined, error));
        }
        return err(createHttpError('ABORTED', 'Request aborted', undefined, error));
      }

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        return err(createHttpError('NETWORK_ERROR', 'Network error', undefined, error));
      }

      if (error.name === 'SyntaxError') {
        return err(createHttpError('PARSE_ERROR', 'Failed to parse response', undefined, error));
      }

      return err(createHttpError('NETWORK_ERROR', error.message, undefined, error));
    }

    return err(createHttpError('NETWORK_ERROR', 'Unknown error'));
  } finally {
    timeoutCleanup?.();
  }
}

/**
 * HTTP client class with configuration
 */
export class HttpClient {
  private baseUrl?: string;
  private defaultHeaders: Record<string, string>;
  private timeout?: number;
  private requestInterceptor?: (url: string, options: HttpRequestOptions) => HttpRequestOptions;
  private responseInterceptor?: <T>(response: HttpResponse<T>) => HttpResponse<T>;

  constructor(options: HttpClientOptions = {}) {
    this.baseUrl = options.baseUrl;
    this.defaultHeaders = options.defaultHeaders ?? {};
    this.timeout = options.timeout;
    this.requestInterceptor = options.requestInterceptor;
    this.responseInterceptor = options.responseInterceptor;
  }

  /**
   * Make an HTTP request
   */
  async request<T = unknown>(
    path: string,
    options: HttpRequestOptions = {}
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    const url = buildUrl(this.baseUrl, path);

    let requestOptions: HttpRequestOptions = {
      ...options,
      headers: { ...this.defaultHeaders, ...options.headers },
      timeout: options.timeout ?? this.timeout,
    };

    if (this.requestInterceptor) {
      requestOptions = this.requestInterceptor(url, requestOptions);
    }

    const result = await httpRequest<T>(url, requestOptions);

    if (result.ok && this.responseInterceptor) {
      return ok(this.responseInterceptor(result.value));
    }

    return result;
  }

  /**
   * GET request
   */
  get<T = unknown>(
    path: string,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  post<T = unknown>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  /**
   * PUT request
   */
  put<T = unknown>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    return this.request<T>(path, { ...options, method: 'PUT', body });
  }

  /**
   * PATCH request
   */
  patch<T = unknown>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
  }

  /**
   * DELETE request
   */
  delete<T = unknown>(
    path: string,
    options?: Omit<HttpRequestOptions, 'method'>
  ): Promise<Result<HttpResponse<T>, HttpError>> {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }

  /**
   * HEAD request
   */
  head(
    path: string,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>
  ): Promise<Result<HttpResponse<void>, HttpError>> {
    return this.request<void>(path, { ...options, method: 'HEAD' });
  }

  /**
   * Create a new client with additional headers
   */
  withHeaders(headers: Record<string, string>): HttpClient {
    return new HttpClient({
      baseUrl: this.baseUrl,
      defaultHeaders: { ...this.defaultHeaders, ...headers },
      timeout: this.timeout,
      requestInterceptor: this.requestInterceptor,
      responseInterceptor: this.responseInterceptor,
    });
  }

  /**
   * Create a new client with authorization header
   */
  withAuth(token: string, type: 'Bearer' | 'Basic' = 'Bearer'): HttpClient {
    return this.withHeaders({ Authorization: `${type} ${token}` });
  }

  /**
   * Create a new client with different timeout
   */
  withTimeout(timeout: number): HttpClient {
    return new HttpClient({
      baseUrl: this.baseUrl,
      defaultHeaders: this.defaultHeaders,
      timeout,
      requestInterceptor: this.requestInterceptor,
      responseInterceptor: this.responseInterceptor,
    });
  }
}

/**
 * Create a new HTTP client
 */
export function createHttpClient(options?: HttpClientOptions): HttpClient {
  return new HttpClient(options);
}

// ============================================
// Convenience Functions
// ============================================

/**
 * Simple GET request
 */
export async function get<T = unknown>(
  url: string,
  options?: Omit<HttpRequestOptions, 'method' | 'body'>
): Promise<Result<HttpResponse<T>, HttpError>> {
  return httpRequest<T>(url, { ...options, method: 'GET' });
}

/**
 * Simple POST request
 */
export async function post<T = unknown>(
  url: string,
  body?: unknown,
  options?: Omit<HttpRequestOptions, 'method' | 'body'>
): Promise<Result<HttpResponse<T>, HttpError>> {
  return httpRequest<T>(url, { ...options, method: 'POST', body });
}

/**
 * Simple PUT request
 */
export async function put<T = unknown>(
  url: string,
  body?: unknown,
  options?: Omit<HttpRequestOptions, 'method' | 'body'>
): Promise<Result<HttpResponse<T>, HttpError>> {
  return httpRequest<T>(url, { ...options, method: 'PUT', body });
}

/**
 * Simple DELETE request
 */
export async function del<T = unknown>(
  url: string,
  options?: Omit<HttpRequestOptions, 'method'>
): Promise<Result<HttpResponse<T>, HttpError>> {
  return httpRequest<T>(url, { ...options, method: 'DELETE' });
}
