/**
 * Structured logging utilities
 */

// ============================================
// Types
// ============================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  [key: string]: unknown;
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  error?: ErrorInfo;
}

export interface ErrorInfo {
  name: string;
  message: string;
  stack?: string;
}

export interface LoggerOptions {
  name?: string;
  minLevel?: LogLevel;
  formatters?: LogFormatters;
  output?: LogOutput;
}

export interface LogFormatters {
  timestamp?: () => string;
  entry?: (entry: LogEntry, name?: string) => string;
}

export type LogOutput = (message: string, level: LogLevel) => void;

// ============================================
// Constants
// ============================================

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

// ============================================
// Default Formatters
// ============================================

/**
 * Default timestamp formatter (ISO 8601)
 */
export function defaultTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Format log entry as JSON
 */
export function formatJson(entry: LogEntry, name?: string): string {
  const output: Record<string, unknown> = {
    ...entry,
  };
  if (name) {
    output.logger = name;
  }
  return JSON.stringify(output);
}

/**
 * Format log entry as human-readable string
 */
export function formatPretty(entry: LogEntry, name?: string): string {
  const parts: string[] = [`[${entry.timestamp}]`, `[${entry.level.toUpperCase().padEnd(5)}]`];

  if (name) {
    parts.push(`[${name}]`);
  }

  parts.push(entry.message);

  if (entry.context && Object.keys(entry.context).length > 0) {
    parts.push(JSON.stringify(entry.context));
  }

  if (entry.error) {
    parts.push(`\nError: ${entry.error.name}: ${entry.error.message}`);
    if (entry.error.stack) {
      parts.push(`\n${entry.error.stack}`);
    }
  }

  return parts.join(' ');
}

// ============================================
// Default Output
// ============================================

/**
 * Default console output
 */
// eslint-disable-next-line no-console
export function consoleOutput(message: string, level: LogLevel): void {
  switch (level) {
    case 'debug':
      // eslint-disable-next-line no-console
      console.debug(message);
      break;
    case 'info':
      // eslint-disable-next-line no-console
      console.info(message);
      break;
    case 'warn':
      // eslint-disable-next-line no-console
      console.warn(message);
      break;
    case 'error':
      // eslint-disable-next-line no-console
      console.error(message);
      break;
  }
}

/**
 * Silent output (for testing)
 */
export function silentOutput(): void {
  // Do nothing
}

// ============================================
// Error Handling
// ============================================

/**
 * Extract error info from an error object
 */
export function extractErrorInfo(error: unknown): ErrorInfo {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  if (typeof error === 'string') {
    return {
      name: 'Error',
      message: error,
    };
  }

  return {
    name: 'UnknownError',
    message: String(error),
  };
}

// ============================================
// Logger Class
// ============================================

/**
 * Structured logger with configurable output
 */
export class Logger {
  private name?: string;
  private minLevel: LogLevel;
  private formatters: Required<LogFormatters>;
  private output: LogOutput;
  private context: LogContext;

  constructor(options: LoggerOptions = {}) {
    this.name = options.name;
    this.minLevel = options.minLevel ?? 'info';
    this.formatters = {
      timestamp: options.formatters?.timestamp ?? defaultTimestamp,
      entry: options.formatters?.entry ?? formatJson,
    };
    this.output = options.output ?? consoleOutput;
    this.context = {};
  }

  /**
   * Create a child logger with additional context
   */
  child(context: LogContext): Logger {
    const child = new Logger({
      name: this.name,
      minLevel: this.minLevel,
      formatters: this.formatters,
      output: this.output,
    });
    child.context = { ...this.context, ...context };
    return child;
  }

  /**
   * Create a child logger with a different name
   */
  named(name: string): Logger {
    const child = new Logger({
      name,
      minLevel: this.minLevel,
      formatters: this.formatters,
      output: this.output,
    });
    child.context = { ...this.context };
    return child;
  }

  /**
   * Set the minimum log level
   */
  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * Check if a level should be logged
   */
  shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.minLevel];
  }

  /**
   * Create a log entry
   */
  private createEntry(
    level: LogLevel,
    message: string,
    context?: LogContext,
    error?: unknown
  ): LogEntry {
    const entry: LogEntry = {
      level,
      message,
      timestamp: this.formatters.timestamp(),
    };

    const mergedContext = { ...this.context, ...context };
    if (Object.keys(mergedContext).length > 0) {
      entry.context = mergedContext;
    }

    if (error !== undefined) {
      entry.error = extractErrorInfo(error);
    }

    return entry;
  }

  /**
   * Log a message at the specified level
   */
  private log(level: LogLevel, message: string, context?: LogContext, error?: unknown): void {
    if (!this.shouldLog(level)) return;

    const entry = this.createEntry(level, message, context, error);
    const formatted = this.formatters.entry(entry, this.name);
    this.output(formatted, level);
  }

  /**
   * Log a debug message
   */
  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context);
  }

  /**
   * Log an info message
   */
  info(message: string, context?: LogContext): void {
    this.log('info', message, context);
  }

  /**
   * Log a warning message
   */
  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context);
  }

  /**
   * Log an error message
   */
  error(message: string, errorOrContext?: unknown, context?: LogContext): void {
    if (
      errorOrContext instanceof Error ||
      (errorOrContext !== null &&
        typeof errorOrContext !== 'object' &&
        errorOrContext !== undefined)
    ) {
      this.log('error', message, context, errorOrContext);
    } else {
      this.log('error', message, errorOrContext as LogContext);
    }
  }

  /**
   * Log with explicit error object
   */
  errorWithCause(message: string, error: unknown, context?: LogContext): void {
    this.log('error', message, context, error);
  }

  /**
   * Time a function execution
   */
  async time<T>(label: string, fn: () => Promise<T>, context?: LogContext): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.info(`${label} completed`, { ...context, durationMs: duration });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.errorWithCause(`${label} failed`, error, {
        ...context,
        durationMs: duration,
      });
      throw error;
    }
  }

  /**
   * Time a synchronous function execution
   */
  timeSync<T>(label: string, fn: () => T, context?: LogContext): T {
    const start = performance.now();
    try {
      const result = fn();
      const duration = performance.now() - start;
      this.info(`${label} completed`, { ...context, durationMs: duration });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.errorWithCause(`${label} failed`, error, {
        ...context,
        durationMs: duration,
      });
      throw error;
    }
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a new logger instance
 */
export function createLogger(options?: LoggerOptions): Logger {
  return new Logger(options);
}

/**
 * Create a JSON logger for production
 */
export function createJsonLogger(name?: string, minLevel?: LogLevel): Logger {
  return new Logger({
    name,
    minLevel: minLevel ?? 'info',
    formatters: {
      entry: formatJson,
    },
  });
}

/**
 * Create a pretty logger for development
 */
export function createPrettyLogger(name?: string, minLevel?: LogLevel): Logger {
  return new Logger({
    name,
    minLevel: minLevel ?? 'debug',
    formatters: {
      entry: formatPretty,
    },
  });
}

/**
 * Create a silent logger for testing
 */
export function createSilentLogger(): Logger {
  return new Logger({
    output: silentOutput,
  });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Parse log level from string
 */
export function parseLogLevel(level: string): LogLevel | undefined {
  const normalized = level.toLowerCase();
  if (normalized in LOG_LEVELS) {
    return normalized as LogLevel;
  }
  return undefined;
}

/**
 * Get log level from environment variable
 */
export function getLogLevelFromEnv(
  envVar: string = 'LOG_LEVEL',
  defaultLevel: LogLevel = 'info'
): LogLevel {
  const envValue = typeof process !== 'undefined' ? process.env[envVar] : undefined;
  if (!envValue) return defaultLevel;
  return parseLogLevel(envValue) ?? defaultLevel;
}

/**
 * Redact sensitive fields from context
 */
export function redactSensitive(
  context: LogContext,
  sensitiveKeys: string[] = ['password', 'token', 'secret', 'apiKey', 'authorization']
): LogContext {
  const result: LogContext = {};

  for (const [key, value] of Object.entries(context)) {
    const isLowerKey = key.toLowerCase();
    if (sensitiveKeys.some((k) => isLowerKey.includes(k.toLowerCase()))) {
      result[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      result[key] = redactSensitive(value as LogContext, sensitiveKeys);
    } else {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Create a request context for logging HTTP requests
 */
export function createRequestContext(method: string, path: string, requestId?: string): LogContext {
  const context: LogContext = {
    method,
    path,
  };
  if (requestId) {
    context.requestId = requestId;
  }
  return context;
}
