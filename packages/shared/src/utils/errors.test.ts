import { describe, it, expect } from 'vitest';
import {
  ErrorCodes,
  ErrorMessages,
  ErrorHttpStatus,
  createError,
  createErrorWithCause,
  isAppError,
  getHttpStatus,
  getErrorMessage,
  createValidationError,
  createNotFoundError,
  createAuthError,
} from './errors';

describe('Error Utilities', () => {
  describe('ErrorCodes', () => {
    it('has authentication error codes', () => {
      expect(ErrorCodes.AUTH_REQUIRED).toBe('AUTH_REQUIRED');
      expect(ErrorCodes.AUTH_INVALID_TOKEN).toBe('AUTH_INVALID_TOKEN');
      expect(ErrorCodes.AUTH_TOKEN_EXPIRED).toBe('AUTH_TOKEN_EXPIRED');
      expect(ErrorCodes.AUTH_INSUFFICIENT_PERMISSIONS).toBe('AUTH_INSUFFICIENT_PERMISSIONS');
    });

    it('has validation error codes', () => {
      expect(ErrorCodes.VALIDATION_FAILED).toBe('VALIDATION_FAILED');
      expect(ErrorCodes.VALIDATION_REQUIRED_FIELD).toBe('VALIDATION_REQUIRED_FIELD');
    });

    it('has resource error codes', () => {
      expect(ErrorCodes.RESOURCE_NOT_FOUND).toBe('RESOURCE_NOT_FOUND');
      expect(ErrorCodes.RESOURCE_ALREADY_EXISTS).toBe('RESOURCE_ALREADY_EXISTS');
    });

    it('has instance error codes', () => {
      expect(ErrorCodes.INSTANCE_NOT_FOUND).toBe('INSTANCE_NOT_FOUND');
      expect(ErrorCodes.INSTANCE_PROVISIONING_FAILED).toBe('INSTANCE_PROVISIONING_FAILED');
    });

    it('has agent error codes', () => {
      expect(ErrorCodes.AGENT_NOT_FOUND).toBe('AGENT_NOT_FOUND');
      expect(ErrorCodes.AGENT_DISPATCH_FAILED).toBe('AGENT_DISPATCH_FAILED');
    });

    it('has artifact error codes', () => {
      expect(ErrorCodes.ARTIFACT_NOT_FOUND).toBe('ARTIFACT_NOT_FOUND');
      expect(ErrorCodes.ARTIFACT_ALREADY_REVIEWED).toBe('ARTIFACT_ALREADY_REVIEWED');
    });

    it('has server error codes', () => {
      expect(ErrorCodes.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
      expect(ErrorCodes.SERVICE_UNAVAILABLE).toBe('SERVICE_UNAVAILABLE');
    });
  });

  describe('ErrorMessages', () => {
    it('has messages for all error codes', () => {
      for (const code of Object.values(ErrorCodes)) {
        expect(ErrorMessages[code]).toBeDefined();
        expect(typeof ErrorMessages[code]).toBe('string');
      }
    });
  });

  describe('ErrorHttpStatus', () => {
    it('has HTTP status for all error codes', () => {
      for (const code of Object.values(ErrorCodes)) {
        expect(ErrorHttpStatus[code]).toBeDefined();
        expect(typeof ErrorHttpStatus[code]).toBe('number');
      }
    });

    it('returns correct status codes', () => {
      expect(ErrorHttpStatus.AUTH_REQUIRED).toBe(401);
      expect(ErrorHttpStatus.AUTH_INSUFFICIENT_PERMISSIONS).toBe(403);
      expect(ErrorHttpStatus.RESOURCE_NOT_FOUND).toBe(404);
      expect(ErrorHttpStatus.INTERNAL_ERROR).toBe(500);
    });
  });

  describe('createError', () => {
    it('creates an error with code and message', () => {
      const error = createError(ErrorCodes.AUTH_REQUIRED);
      expect(error.code).toBe('AUTH_REQUIRED');
      expect(error.message).toBe('Authentication is required');
    });

    it('creates an error with details', () => {
      const error = createError(ErrorCodes.VALIDATION_FAILED, { field: 'email' });
      expect(error.code).toBe('VALIDATION_FAILED');
      expect(error.details).toEqual({ field: 'email' });
    });

    it('creates an error with custom message', () => {
      const error = createError(ErrorCodes.VALIDATION_FAILED, undefined, 'Custom message');
      expect(error.message).toBe('Custom message');
    });
  });

  describe('createErrorWithCause', () => {
    it('creates an error with a cause', () => {
      const cause = new Error('Original error');
      const error = createErrorWithCause(ErrorCodes.INTERNAL_ERROR, cause);
      expect(error.code).toBe('INTERNAL_ERROR');
      expect(error.cause).toBe(cause);
    });

    it('includes details with cause', () => {
      const cause = new Error('Original error');
      const error = createErrorWithCause(ErrorCodes.INTERNAL_ERROR, cause, { operation: 'save' });
      expect(error.details).toEqual({ operation: 'save' });
    });
  });

  describe('isAppError', () => {
    it('returns true for valid AppError', () => {
      const error = createError(ErrorCodes.AUTH_REQUIRED);
      expect(isAppError(error)).toBe(true);
    });

    it('returns false for regular Error', () => {
      const error = new Error('test');
      expect(isAppError(error)).toBe(false);
    });

    it('returns false for null', () => {
      expect(isAppError(null)).toBe(false);
    });

    it('returns false for non-object', () => {
      expect(isAppError('error')).toBe(false);
    });

    it('returns false for incomplete error objects', () => {
      expect(isAppError({ code: 'TEST' })).toBe(false);
      expect(isAppError({ message: 'test' })).toBe(false);
    });
  });

  describe('getHttpStatus', () => {
    it('returns HTTP status for error code', () => {
      expect(getHttpStatus(ErrorCodes.AUTH_REQUIRED)).toBe(401);
      expect(getHttpStatus(ErrorCodes.RESOURCE_NOT_FOUND)).toBe(404);
      expect(getHttpStatus(ErrorCodes.INTERNAL_ERROR)).toBe(500);
    });
  });

  describe('getErrorMessage', () => {
    it('returns message for error code', () => {
      expect(getErrorMessage(ErrorCodes.AUTH_REQUIRED)).toBe('Authentication is required');
      expect(getErrorMessage(ErrorCodes.RESOURCE_NOT_FOUND)).toBe('Resource not found');
    });
  });

  describe('createValidationError', () => {
    it('creates a validation error with field details', () => {
      const error = createValidationError('email', 'Invalid email format');
      expect(error.code).toBe('VALIDATION_FAILED');
      expect(error.message).toBe('Invalid email format');
      expect(error.details).toEqual({ field: 'email', fieldMessage: 'Invalid email format' });
    });
  });

  describe('createNotFoundError', () => {
    it('creates a not found error for resource', () => {
      const error = createNotFoundError('User');
      expect(error.code).toBe('RESOURCE_NOT_FOUND');
      expect(error.message).toBe('User not found');
      expect(error.details).toEqual({ resource: 'User' });
    });

    it('creates a not found error with ID', () => {
      const error = createNotFoundError('User', 'user-123');
      expect(error.message).toBe('User not found: user-123');
      expect(error.details).toEqual({ resource: 'User', id: 'user-123' });
    });
  });

  describe('createAuthError', () => {
    it('creates an auth required error by default', () => {
      const error = createAuthError();
      expect(error.code).toBe('AUTH_REQUIRED');
    });

    it('creates auth error with specific code', () => {
      const error = createAuthError(ErrorCodes.AUTH_TOKEN_EXPIRED);
      expect(error.code).toBe('AUTH_TOKEN_EXPIRED');
    });
  });
});
