/**
 * Standardized error codes and error creation utilities
 */

// ============================================
// Error Codes
// ============================================

export const ErrorCodes = {
  // Authentication errors (1xxx)
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  AUTH_INVALID_TOKEN: 'AUTH_INVALID_TOKEN',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_INSUFFICIENT_PERMISSIONS: 'AUTH_INSUFFICIENT_PERMISSIONS',

  // Validation errors (2xxx)
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  VALIDATION_REQUIRED_FIELD: 'VALIDATION_REQUIRED_FIELD',
  VALIDATION_INVALID_FORMAT: 'VALIDATION_INVALID_FORMAT',
  VALIDATION_OUT_OF_RANGE: 'VALIDATION_OUT_OF_RANGE',

  // Resource errors (3xxx)
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',
  RESOURCE_GONE: 'RESOURCE_GONE',

  // Instance errors (4xxx)
  INSTANCE_NOT_FOUND: 'INSTANCE_NOT_FOUND',
  INSTANCE_ALREADY_RUNNING: 'INSTANCE_ALREADY_RUNNING',
  INSTANCE_NOT_RUNNING: 'INSTANCE_NOT_RUNNING',
  INSTANCE_PROVISIONING_FAILED: 'INSTANCE_PROVISIONING_FAILED',
  INSTANCE_LIMIT_REACHED: 'INSTANCE_LIMIT_REACHED',

  // Agent errors (5xxx)
  AGENT_NOT_FOUND: 'AGENT_NOT_FOUND',
  AGENT_ALREADY_RUNNING: 'AGENT_ALREADY_RUNNING',
  AGENT_DISPATCH_FAILED: 'AGENT_DISPATCH_FAILED',
  AGENT_EXECUTION_FAILED: 'AGENT_EXECUTION_FAILED',

  // Artifact errors (6xxx)
  ARTIFACT_NOT_FOUND: 'ARTIFACT_NOT_FOUND',
  ARTIFACT_ALREADY_REVIEWED: 'ARTIFACT_ALREADY_REVIEWED',
  ARTIFACT_INVALID_STATUS: 'ARTIFACT_INVALID_STATUS',

  // Server errors (9xxx)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  TIMEOUT: 'TIMEOUT',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

// ============================================
// Error Messages
// ============================================

export const ErrorMessages: Record<ErrorCode, string> = {
  AUTH_REQUIRED: 'Authentication is required',
  AUTH_INVALID_TOKEN: 'Invalid authentication token',
  AUTH_TOKEN_EXPIRED: 'Authentication token has expired',
  AUTH_INSUFFICIENT_PERMISSIONS: 'Insufficient permissions for this operation',

  VALIDATION_FAILED: 'Validation failed',
  VALIDATION_REQUIRED_FIELD: 'Required field is missing',
  VALIDATION_INVALID_FORMAT: 'Invalid format',
  VALIDATION_OUT_OF_RANGE: 'Value is out of allowed range',

  RESOURCE_NOT_FOUND: 'Resource not found',
  RESOURCE_ALREADY_EXISTS: 'Resource already exists',
  RESOURCE_CONFLICT: 'Resource conflict',
  RESOURCE_GONE: 'Resource is no longer available',

  INSTANCE_NOT_FOUND: 'Instance not found',
  INSTANCE_ALREADY_RUNNING: 'Instance is already running',
  INSTANCE_NOT_RUNNING: 'Instance is not running',
  INSTANCE_PROVISIONING_FAILED: 'Failed to provision instance',
  INSTANCE_LIMIT_REACHED: 'Instance limit reached',

  AGENT_NOT_FOUND: 'Agent not found',
  AGENT_ALREADY_RUNNING: 'Agent is already running',
  AGENT_DISPATCH_FAILED: 'Failed to dispatch agent',
  AGENT_EXECUTION_FAILED: 'Agent execution failed',

  ARTIFACT_NOT_FOUND: 'Artifact not found',
  ARTIFACT_ALREADY_REVIEWED: 'Artifact has already been reviewed',
  ARTIFACT_INVALID_STATUS: 'Invalid artifact status for this operation',

  INTERNAL_ERROR: 'Internal server error',
  SERVICE_UNAVAILABLE: 'Service is temporarily unavailable',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
  TIMEOUT: 'Operation timed out',
};

// ============================================
// HTTP Status Mapping
// ============================================

export const ErrorHttpStatus: Record<ErrorCode, number> = {
  AUTH_REQUIRED: 401,
  AUTH_INVALID_TOKEN: 401,
  AUTH_TOKEN_EXPIRED: 401,
  AUTH_INSUFFICIENT_PERMISSIONS: 403,

  VALIDATION_FAILED: 400,
  VALIDATION_REQUIRED_FIELD: 400,
  VALIDATION_INVALID_FORMAT: 400,
  VALIDATION_OUT_OF_RANGE: 400,

  RESOURCE_NOT_FOUND: 404,
  RESOURCE_ALREADY_EXISTS: 409,
  RESOURCE_CONFLICT: 409,
  RESOURCE_GONE: 410,

  INSTANCE_NOT_FOUND: 404,
  INSTANCE_ALREADY_RUNNING: 409,
  INSTANCE_NOT_RUNNING: 400,
  INSTANCE_PROVISIONING_FAILED: 500,
  INSTANCE_LIMIT_REACHED: 429,

  AGENT_NOT_FOUND: 404,
  AGENT_ALREADY_RUNNING: 409,
  AGENT_DISPATCH_FAILED: 500,
  AGENT_EXECUTION_FAILED: 500,

  ARTIFACT_NOT_FOUND: 404,
  ARTIFACT_ALREADY_REVIEWED: 409,
  ARTIFACT_INVALID_STATUS: 400,

  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
  RATE_LIMIT_EXCEEDED: 429,
  TIMEOUT: 504,
};

// ============================================
// Error Types
// ============================================

export interface AppError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  cause?: Error;
}

// ============================================
// Error Creation Utilities
// ============================================

/**
 * Create an application error
 */
export function createError(
  code: ErrorCode,
  details?: Record<string, unknown>,
  customMessage?: string
): AppError {
  return {
    code,
    message: customMessage ?? ErrorMessages[code],
    ...(details && { details }),
  };
}

/**
 * Create an application error with a cause
 */
export function createErrorWithCause(
  code: ErrorCode,
  cause: Error,
  details?: Record<string, unknown>
): AppError {
  return {
    code,
    message: ErrorMessages[code],
    cause,
    ...(details && { details }),
  };
}

/**
 * Check if an error is an AppError
 */
export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as AppError).code === 'string' &&
    typeof (error as AppError).message === 'string'
  );
}

/**
 * Get HTTP status for an error code
 */
export function getHttpStatus(code: ErrorCode): number {
  return ErrorHttpStatus[code];
}

/**
 * Get default message for an error code
 */
export function getErrorMessage(code: ErrorCode): string {
  return ErrorMessages[code];
}

/**
 * Create a validation error with field details
 */
export function createValidationError(field: string, message: string): AppError {
  return createError(ErrorCodes.VALIDATION_FAILED, { field, fieldMessage: message }, message);
}

/**
 * Create a not found error
 */
export function createNotFoundError(resource: string, id?: string): AppError {
  return createError(
    ErrorCodes.RESOURCE_NOT_FOUND,
    { resource, ...(id && { id }) },
    `${resource} not found${id ? `: ${id}` : ''}`
  );
}

/**
 * Create an authentication error
 */
export function createAuthError(
  code:
    | typeof ErrorCodes.AUTH_REQUIRED
    | typeof ErrorCodes.AUTH_INVALID_TOKEN
    | typeof ErrorCodes.AUTH_TOKEN_EXPIRED
    | typeof ErrorCodes.AUTH_INSUFFICIENT_PERMISSIONS = ErrorCodes.AUTH_REQUIRED
): AppError {
  return createError(code);
}
