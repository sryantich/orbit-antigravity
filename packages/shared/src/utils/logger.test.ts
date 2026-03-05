import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  Logger,
  createLogger,
  createJsonLogger,
  createPrettyLogger,
  createSilentLogger,
  defaultTimestamp,
  formatJson,
  formatPretty,
  consoleOutput,
  silentOutput,
  extractErrorInfo,
  parseLogLevel,
  getLogLevelFromEnv,
  redactSensitive,
  createRequestContext,
  type LogEntry,
} from './logger';

describe('Logger Utilities', () => {
  describe('defaultTimestamp', () => {
    it('returns ISO 8601 timestamp', () => {
      const timestamp = defaultTimestamp();
      expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('formatJson', () => {
    it('formats entry as JSON', () => {
      const entry: LogEntry = {
        level: 'info',
        message: 'test message',
        timestamp: '2024-01-01T00:00:00.000Z',
      };
      const result = formatJson(entry);
      expect(JSON.parse(result)).toEqual(entry);
    });

    it('includes logger name', () => {
      const entry: LogEntry = {
        level: 'info',
        message: 'test',
        timestamp: '2024-01-01T00:00:00.000Z',
      };
      const result = formatJson(entry, 'api');
      expect(JSON.parse(result).logger).toBe('api');
    });

    it('includes context', () => {
      const entry: LogEntry = {
        level: 'info',
        message: 'test',
        timestamp: '2024-01-01T00:00:00.000Z',
        context: { userId: '123' },
      };
      const result = formatJson(entry);
      expect(JSON.parse(result).context.userId).toBe('123');
    });
  });

  describe('formatPretty', () => {
    it('formats entry as readable string', () => {
      const entry: LogEntry = {
        level: 'info',
        message: 'test message',
        timestamp: '2024-01-01T00:00:00.000Z',
      };
      const result = formatPretty(entry);
      expect(result).toContain('[2024-01-01T00:00:00.000Z]');
      expect(result).toContain('[INFO ]');
      expect(result).toContain('test message');
    });

    it('includes logger name', () => {
      const entry: LogEntry = {
        level: 'warn',
        message: 'test',
        timestamp: '2024-01-01T00:00:00.000Z',
      };
      const result = formatPretty(entry, 'api');
      expect(result).toContain('[api]');
    });

    it('includes context', () => {
      const entry: LogEntry = {
        level: 'info',
        message: 'test',
        timestamp: '2024-01-01T00:00:00.000Z',
        context: { key: 'value' },
      };
      const result = formatPretty(entry);
      expect(result).toContain('"key":"value"');
    });

    it('includes error info', () => {
      const entry: LogEntry = {
        level: 'error',
        message: 'failed',
        timestamp: '2024-01-01T00:00:00.000Z',
        error: { name: 'Error', message: 'Something went wrong' },
      };
      const result = formatPretty(entry);
      expect(result).toContain('Error: Error: Something went wrong');
    });
  });

  describe('consoleOutput', () => {
    beforeEach(() => {
      // eslint-disable-next-line no-console
      vi.spyOn(console, 'debug').mockImplementation(() => {});
      // eslint-disable-next-line no-console
      vi.spyOn(console, 'info').mockImplementation(() => {});
      // eslint-disable-next-line no-console
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      // eslint-disable-next-line no-console
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('outputs to console.debug for debug level', () => {
      consoleOutput('test', 'debug');
      expect(console.debug).toHaveBeenCalledWith('test');
    });

    it('outputs to console.info for info level', () => {
      consoleOutput('test', 'info');
      expect(console.info).toHaveBeenCalledWith('test');
    });

    it('outputs to console.warn for warn level', () => {
      consoleOutput('test', 'warn');
      expect(console.warn).toHaveBeenCalledWith('test');
    });

    it('outputs to console.error for error level', () => {
      consoleOutput('test', 'error');
      expect(console.error).toHaveBeenCalledWith('test');
    });
  });

  describe('silentOutput', () => {
    it('does nothing', () => {
      expect(() => silentOutput()).not.toThrow();
    });
  });

  describe('extractErrorInfo', () => {
    it('extracts info from Error object', () => {
      const error = new Error('test error');
      error.name = 'CustomError';
      const info = extractErrorInfo(error);
      expect(info.name).toBe('CustomError');
      expect(info.message).toBe('test error');
      expect(info.stack).toBeDefined();
    });

    it('handles string errors', () => {
      const info = extractErrorInfo('string error');
      expect(info.name).toBe('Error');
      expect(info.message).toBe('string error');
    });

    it('handles unknown errors', () => {
      const info = extractErrorInfo({ custom: 'error' });
      expect(info.name).toBe('UnknownError');
      expect(info.message).toBe('[object Object]');
    });
  });

  describe('Logger class', () => {
    it('creates logger with default options', () => {
      const logger = new Logger();
      expect(logger).toBeInstanceOf(Logger);
    });

    it('creates logger with custom name', () => {
      const output = vi.fn();
      const logger = new Logger({
        name: 'test-logger',
        output,
        formatters: { entry: (e, n) => `${n}: ${e.message}` },
      });
      logger.info('test');
      expect(output).toHaveBeenCalledWith('test-logger: test', 'info');
    });

    it('respects minimum log level', () => {
      const output = vi.fn();
      const logger = new Logger({ minLevel: 'warn', output });

      logger.debug('debug');
      logger.info('info');
      logger.warn('warn');
      logger.error('error');

      expect(output).toHaveBeenCalledTimes(2);
    });

    it('shouldLog returns correct values', () => {
      const logger = new Logger({ minLevel: 'warn' });
      expect(logger.shouldLog('debug')).toBe(false);
      expect(logger.shouldLog('info')).toBe(false);
      expect(logger.shouldLog('warn')).toBe(true);
      expect(logger.shouldLog('error')).toBe(true);
    });

    it('setLevel changes minimum level', () => {
      const logger = new Logger({ minLevel: 'error' });
      expect(logger.shouldLog('warn')).toBe(false);

      logger.setLevel('debug');
      expect(logger.shouldLog('debug')).toBe(true);
    });

    it('child logger inherits settings and adds context', () => {
      const output = vi.fn();
      const parent = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      const child = parent.child({ requestId: '123' });
      child.info('test');

      const call = output.mock.calls[0][0];
      expect(JSON.parse(call).context.requestId).toBe('123');
    });

    it('named creates child with different name', () => {
      const output = vi.fn();
      const parent = new Logger({
        name: 'parent',
        output,
        formatters: { entry: (e, n) => `${n}: ${e.message}` },
      });

      const child = parent.named('child');
      child.info('test');

      expect(output).toHaveBeenCalledWith('child: test', 'info');
    });

    it('debug logs at debug level', () => {
      const output = vi.fn();
      const logger = new Logger({ minLevel: 'debug', output });
      logger.debug('debug message');
      expect(output).toHaveBeenCalledWith(expect.any(String), 'debug');
    });

    it('info logs at info level', () => {
      const output = vi.fn();
      const logger = new Logger({ output });
      logger.info('info message');
      expect(output).toHaveBeenCalledWith(expect.any(String), 'info');
    });

    it('warn logs at warn level', () => {
      const output = vi.fn();
      const logger = new Logger({ output });
      logger.warn('warn message');
      expect(output).toHaveBeenCalledWith(expect.any(String), 'warn');
    });

    it('error logs at error level', () => {
      const output = vi.fn();
      const logger = new Logger({ output });
      logger.error('error message');
      expect(output).toHaveBeenCalledWith(expect.any(String), 'error');
    });

    it('error accepts Error object as second argument', () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      const error = new Error('test error');
      logger.error('operation failed', error);

      const call = output.mock.calls[0][0];
      expect(JSON.parse(call).error.message).toBe('test error');
    });

    it('error accepts context as second argument', () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      logger.error('operation failed', { userId: '123' });

      const call = output.mock.calls[0][0];
      expect(JSON.parse(call).context.userId).toBe('123');
    });

    it('errorWithCause logs with explicit error', () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      logger.errorWithCause('failed', new Error('cause'), { op: 'test' });

      const call = output.mock.calls[0][0];
      const parsed = JSON.parse(call);
      expect(parsed.error.message).toBe('cause');
      expect(parsed.context.op).toBe('test');
    });

    it('time logs duration for async functions', async () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      const result = await logger.time('operation', async () => {
        return 'result';
      });

      expect(result).toBe('result');
      const call = output.mock.calls[0][0];
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('operation completed');
      expect(parsed.context.durationMs).toBeDefined();
    });

    it('time logs error for failed async functions', async () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      await expect(
        logger.time('operation', async () => {
          throw new Error('failed');
        })
      ).rejects.toThrow('failed');

      const call = output.mock.calls[0][0];
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('operation failed');
      expect(parsed.error.message).toBe('failed');
    });

    it('timeSync logs duration for sync functions', () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      const result = logger.timeSync('operation', () => 'result');

      expect(result).toBe('result');
      const call = output.mock.calls[0][0];
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('operation completed');
    });

    it('timeSync logs error for failed sync functions', () => {
      const output = vi.fn();
      const logger = new Logger({
        output,
        formatters: { entry: formatJson },
      });

      expect(() =>
        logger.timeSync('operation', () => {
          throw new Error('failed');
        })
      ).toThrow('failed');

      const call = output.mock.calls[0][0];
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('operation failed');
    });
  });

  describe('Factory Functions', () => {
    it('createLogger creates logger', () => {
      const logger = createLogger({ name: 'test' });
      expect(logger).toBeInstanceOf(Logger);
    });

    it('createJsonLogger creates JSON logger', () => {
      const output = vi.fn();
      const logger = createJsonLogger('api');
      // Replace output for testing
      (logger as unknown as { output: typeof output }).output = output;
      logger.info('test');

      expect(() => JSON.parse(output.mock.calls[0][0])).not.toThrow();
    });

    it('createPrettyLogger creates pretty logger', () => {
      const logger = createPrettyLogger('api', 'debug');
      expect(logger).toBeInstanceOf(Logger);
      expect(logger.shouldLog('debug')).toBe(true);
    });

    it('createSilentLogger creates silent logger', () => {
      const logger = createSilentLogger();
      expect(() => logger.info('test')).not.toThrow();
    });
  });

  describe('parseLogLevel', () => {
    it('parses valid log levels', () => {
      expect(parseLogLevel('debug')).toBe('debug');
      expect(parseLogLevel('info')).toBe('info');
      expect(parseLogLevel('warn')).toBe('warn');
      expect(parseLogLevel('error')).toBe('error');
    });

    it('handles case insensitivity', () => {
      expect(parseLogLevel('DEBUG')).toBe('debug');
      expect(parseLogLevel('Info')).toBe('info');
    });

    it('returns undefined for invalid levels', () => {
      expect(parseLogLevel('invalid')).toBeUndefined();
      expect(parseLogLevel('')).toBeUndefined();
    });
  });

  describe('getLogLevelFromEnv', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv };
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it('returns level from environment variable', () => {
      process.env.LOG_LEVEL = 'debug';
      expect(getLogLevelFromEnv()).toBe('debug');
    });

    it('returns default for missing env var', () => {
      delete process.env.LOG_LEVEL;
      expect(getLogLevelFromEnv()).toBe('info');
    });

    it('returns default for invalid env value', () => {
      process.env.LOG_LEVEL = 'invalid';
      expect(getLogLevelFromEnv()).toBe('info');
    });

    it('uses custom env var name', () => {
      process.env.CUSTOM_LEVEL = 'warn';
      expect(getLogLevelFromEnv('CUSTOM_LEVEL')).toBe('warn');
    });

    it('uses custom default level', () => {
      delete process.env.LOG_LEVEL;
      expect(getLogLevelFromEnv('LOG_LEVEL', 'error')).toBe('error');
    });
  });

  describe('redactSensitive', () => {
    it('redacts sensitive fields', () => {
      const context = {
        userId: '123',
        password: 'secret123',
        apiKey: 'key123',
      };
      const result = redactSensitive(context);
      expect(result.userId).toBe('123');
      expect(result.password).toBe('[REDACTED]');
      expect(result.apiKey).toBe('[REDACTED]');
    });

    it('handles nested objects', () => {
      const context = {
        user: {
          id: '123',
          token: 'abc123',
        },
      };
      const result = redactSensitive(context);
      expect((result.user as Record<string, unknown>).id).toBe('123');
      expect((result.user as Record<string, unknown>).token).toBe('[REDACTED]');
    });

    it('uses custom sensitive keys', () => {
      const context = {
        ssn: '123-45-6789',
        name: 'John',
      };
      const result = redactSensitive(context, ['ssn']);
      expect(result.ssn).toBe('[REDACTED]');
      expect(result.name).toBe('John');
    });

    it('handles partial matches', () => {
      const context = {
        userPassword: 'secret',
        authToken: 'token123',
      };
      const result = redactSensitive(context);
      expect(result.userPassword).toBe('[REDACTED]');
      expect(result.authToken).toBe('[REDACTED]');
    });
  });

  describe('createRequestContext', () => {
    it('creates request context', () => {
      const context = createRequestContext('GET', '/api/users');
      expect(context.method).toBe('GET');
      expect(context.path).toBe('/api/users');
    });

    it('includes requestId when provided', () => {
      const context = createRequestContext('POST', '/api/users', 'req-123');
      expect(context.requestId).toBe('req-123');
    });

    it('excludes requestId when not provided', () => {
      const context = createRequestContext('GET', '/api/users');
      expect(context.requestId).toBeUndefined();
    });
  });
});
