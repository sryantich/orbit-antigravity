import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  parseString,
  parseInt,
  parseFloat,
  parseBoolean,
  parseJson,
  parseList,
  parseUrl,
  createEnumParser,
  createRegexParser,
  createRangeValidator,
  createMinLengthValidator,
  createMaxLengthValidator,
  createPatternValidator,
  getEnvValue,
  isEnv,
  isDevelopment,
  isProduction,
  isTest,
  requireEnv,
  getEnv,
  getEnvOptional,
  requireEnvInt,
  getEnvInt,
  requireEnvBool,
  getEnvBool,
  requireEnvUrl,
  getEnvList,
  getEnvParsed,
  requireEnvParsed,
  validateEnv,
  formatEnvErrors,
  validateEnvOrThrow,
  envString,
  envStringOptional,
  envInt,
  envIntOptional,
  envBool,
  envBoolOptional,
  envUrl,
  envUrlOptional,
  envEnum,
  envEnumOptional,
} from './env';

describe('Environment Utilities', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Parsers', () => {
    describe('parseString', () => {
      it('returns the string as-is', () => {
        expect(parseString('hello')).toBe('hello');
        expect(parseString('')).toBe('');
      });
    });

    describe('parseInt', () => {
      it('parses valid integers', () => {
        expect(parseInt('42')).toBe(42);
        expect(parseInt('-10')).toBe(-10);
        expect(parseInt('0')).toBe(0);
      });

      it('returns undefined for invalid integers', () => {
        expect(parseInt('abc')).toBeUndefined();
        expect(parseInt('12.5')).toBe(12);
        expect(parseInt('')).toBeUndefined();
      });
    });

    describe('parseFloat', () => {
      it('parses valid floats', () => {
        expect(parseFloat('3.14')).toBe(3.14);
        expect(parseFloat('-2.5')).toBe(-2.5);
        expect(parseFloat('42')).toBe(42);
      });

      it('returns undefined for invalid floats', () => {
        expect(parseFloat('abc')).toBeUndefined();
        expect(parseFloat('')).toBeUndefined();
      });
    });

    describe('parseBoolean', () => {
      it('parses truthy values', () => {
        expect(parseBoolean('true')).toBe(true);
        expect(parseBoolean('TRUE')).toBe(true);
        expect(parseBoolean('1')).toBe(true);
        expect(parseBoolean('yes')).toBe(true);
        expect(parseBoolean('on')).toBe(true);
      });

      it('parses falsy values', () => {
        expect(parseBoolean('false')).toBe(false);
        expect(parseBoolean('FALSE')).toBe(false);
        expect(parseBoolean('0')).toBe(false);
        expect(parseBoolean('no')).toBe(false);
        expect(parseBoolean('off')).toBe(false);
      });

      it('returns undefined for invalid values', () => {
        expect(parseBoolean('abc')).toBeUndefined();
        expect(parseBoolean('')).toBeUndefined();
      });
    });

    describe('parseJson', () => {
      it('parses valid JSON', () => {
        expect(parseJson('{"a":1}')).toEqual({ a: 1 });
        expect(parseJson('[1,2,3]')).toEqual([1, 2, 3]);
        expect(parseJson('"string"')).toBe('string');
      });

      it('returns undefined for invalid JSON', () => {
        expect(parseJson('invalid')).toBeUndefined();
        expect(parseJson('')).toBeUndefined();
      });
    });

    describe('parseList', () => {
      it('parses comma-separated list', () => {
        expect(parseList('a,b,c')).toEqual(['a', 'b', 'c']);
        expect(parseList('a, b, c')).toEqual(['a', 'b', 'c']);
        expect(parseList('single')).toEqual(['single']);
      });

      it('filters empty values', () => {
        expect(parseList('a,,b')).toEqual(['a', 'b']);
        expect(parseList('')).toEqual([]);
      });
    });

    describe('parseUrl', () => {
      it('parses valid URLs', () => {
        const url = parseUrl('https://example.com/path');
        expect(url?.hostname).toBe('example.com');
        expect(url?.pathname).toBe('/path');
      });

      it('returns undefined for invalid URLs', () => {
        expect(parseUrl('not-a-url')).toBeUndefined();
      });
    });

    describe('createEnumParser', () => {
      it('parses valid enum values', () => {
        const parser = createEnumParser(['a', 'b', 'c']);
        expect(parser('a')).toBe('a');
        expect(parser('b')).toBe('b');
      });

      it('returns undefined for invalid enum values', () => {
        const parser = createEnumParser(['a', 'b', 'c']);
        expect(parser('d')).toBeUndefined();
      });
    });

    describe('createRegexParser', () => {
      it('parses matching values', () => {
        const parser = createRegexParser(/^\d{3}-\d{4}$/);
        expect(parser('123-4567')).toBe('123-4567');
      });

      it('returns undefined for non-matching values', () => {
        const parser = createRegexParser(/^\d{3}-\d{4}$/);
        expect(parser('invalid')).toBeUndefined();
      });
    });
  });

  describe('Validators', () => {
    describe('createRangeValidator', () => {
      it('validates numbers in range', () => {
        const validator = createRangeValidator(1, 10);
        expect(validator(5)).toBe(true);
        expect(validator(1)).toBe(true);
        expect(validator(10)).toBe(true);
        expect(validator(0)).toBe(false);
        expect(validator(11)).toBe(false);
      });
    });

    describe('createMinLengthValidator', () => {
      it('validates string length', () => {
        const validator = createMinLengthValidator(3);
        expect(validator('abc')).toBe(true);
        expect(validator('abcd')).toBe(true);
        expect(validator('ab')).toBe(false);
      });
    });

    describe('createMaxLengthValidator', () => {
      it('validates string length', () => {
        const validator = createMaxLengthValidator(3);
        expect(validator('abc')).toBe(true);
        expect(validator('ab')).toBe(true);
        expect(validator('abcd')).toBe(false);
      });
    });

    describe('createPatternValidator', () => {
      it('validates pattern match', () => {
        const validator = createPatternValidator(/^[a-z]+$/);
        expect(validator('abc')).toBe(true);
        expect(validator('ABC')).toBe(false);
      });
    });
  });

  describe('Environment Access', () => {
    describe('getEnvValue', () => {
      it('gets environment variable', () => {
        process.env.TEST_VAR = 'value';
        expect(getEnvValue('TEST_VAR')).toBe('value');
      });

      it('returns undefined for missing variable', () => {
        delete process.env.MISSING_VAR;
        expect(getEnvValue('MISSING_VAR')).toBeUndefined();
      });
    });

    describe('isEnv', () => {
      it('checks NODE_ENV', () => {
        process.env.NODE_ENV = 'production';
        expect(isEnv('production')).toBe(true);
        expect(isEnv('PRODUCTION')).toBe(true);
        expect(isEnv('development')).toBe(false);
      });
    });

    describe('isDevelopment', () => {
      it('returns true for development', () => {
        process.env.NODE_ENV = 'development';
        expect(isDevelopment()).toBe(true);
      });

      it('returns false for other environments', () => {
        process.env.NODE_ENV = 'production';
        expect(isDevelopment()).toBe(false);
      });
    });

    describe('isProduction', () => {
      it('returns true for production', () => {
        process.env.NODE_ENV = 'production';
        expect(isProduction()).toBe(true);
      });
    });

    describe('isTest', () => {
      it('returns true for test', () => {
        process.env.NODE_ENV = 'test';
        expect(isTest()).toBe(true);
      });
    });
  });

  describe('Single Variable Functions', () => {
    describe('requireEnv', () => {
      it('returns value for set variable', () => {
        process.env.REQUIRED = 'value';
        const result = requireEnv('REQUIRED');
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value).toBe('value');
      });

      it('returns error for missing variable', () => {
        delete process.env.MISSING;
        const result = requireEnv('MISSING');
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.error.variable).toBe('MISSING');
      });

      it('returns error for empty variable', () => {
        process.env.EMPTY = '';
        const result = requireEnv('EMPTY');
        expect(result.ok).toBe(false);
      });
    });

    describe('getEnv', () => {
      it('returns value for set variable', () => {
        process.env.GET_ENV = 'value';
        expect(getEnv('GET_ENV', 'default')).toBe('value');
      });

      it('returns default for missing variable', () => {
        delete process.env.MISSING;
        expect(getEnv('MISSING', 'default')).toBe('default');
      });
    });

    describe('getEnvOptional', () => {
      it('returns value for set variable', () => {
        process.env.OPTIONAL = 'value';
        expect(getEnvOptional('OPTIONAL')).toBe('value');
      });

      it('returns undefined for missing variable', () => {
        delete process.env.MISSING;
        expect(getEnvOptional('MISSING')).toBeUndefined();
      });
    });

    describe('requireEnvInt', () => {
      it('returns parsed integer', () => {
        process.env.INT_VAR = '42';
        const result = requireEnvInt('INT_VAR');
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value).toBe(42);
      });

      it('returns error for invalid integer', () => {
        process.env.INT_VAR = 'abc';
        const result = requireEnvInt('INT_VAR');
        expect(result.ok).toBe(false);
      });
    });

    describe('getEnvInt', () => {
      it('returns parsed integer', () => {
        process.env.INT_VAR = '42';
        expect(getEnvInt('INT_VAR', 0)).toBe(42);
      });

      it('returns default for invalid', () => {
        process.env.INT_VAR = 'abc';
        expect(getEnvInt('INT_VAR', 0)).toBe(0);
      });
    });

    describe('requireEnvBool', () => {
      it('returns parsed boolean', () => {
        process.env.BOOL_VAR = 'true';
        const result = requireEnvBool('BOOL_VAR');
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value).toBe(true);
      });

      it('returns error for invalid boolean', () => {
        process.env.BOOL_VAR = 'maybe';
        const result = requireEnvBool('BOOL_VAR');
        expect(result.ok).toBe(false);
      });
    });

    describe('getEnvBool', () => {
      it('returns parsed boolean', () => {
        process.env.BOOL_VAR = 'false';
        expect(getEnvBool('BOOL_VAR', true)).toBe(false);
      });

      it('returns default for invalid', () => {
        process.env.BOOL_VAR = 'maybe';
        expect(getEnvBool('BOOL_VAR', true)).toBe(true);
      });
    });

    describe('requireEnvUrl', () => {
      it('returns parsed URL', () => {
        process.env.URL_VAR = 'https://example.com';
        const result = requireEnvUrl('URL_VAR');
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value.hostname).toBe('example.com');
      });

      it('returns error for invalid URL', () => {
        process.env.URL_VAR = 'not-a-url';
        const result = requireEnvUrl('URL_VAR');
        expect(result.ok).toBe(false);
      });
    });

    describe('getEnvList', () => {
      it('returns parsed list', () => {
        process.env.LIST_VAR = 'a,b,c';
        expect(getEnvList('LIST_VAR')).toEqual(['a', 'b', 'c']);
      });

      it('returns default for missing', () => {
        delete process.env.MISSING;
        expect(getEnvList('MISSING', ['default'])).toEqual(['default']);
      });
    });

    describe('getEnvParsed', () => {
      it('returns parsed value', () => {
        process.env.PARSED = '42';
        expect(getEnvParsed('PARSED', parseInt, 0)).toBe(42);
      });

      it('returns default for invalid', () => {
        process.env.PARSED = 'abc';
        expect(getEnvParsed('PARSED', parseInt, 0)).toBe(0);
      });
    });

    describe('requireEnvParsed', () => {
      it('returns parsed value', () => {
        process.env.PARSED = '42';
        const result = requireEnvParsed('PARSED', parseInt, 'integer');
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value).toBe(42);
      });

      it('returns error for invalid', () => {
        process.env.PARSED = 'abc';
        const result = requireEnvParsed('PARSED', parseInt, 'integer');
        expect(result.ok).toBe(false);
      });
    });
  });

  describe('Schema Validation', () => {
    describe('validateEnv', () => {
      it('validates required variables', () => {
        process.env.REQUIRED = 'value';
        const result = validateEnv({
          REQUIRED: { required: true },
        });
        expect(result.ok).toBe(true);
      });

      it('returns errors for missing required', () => {
        delete process.env.MISSING;
        const result = validateEnv({
          MISSING: { required: true },
        });
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.error.length).toBe(1);
      });

      it('uses default values', () => {
        delete process.env.OPTIONAL;
        const result = validateEnv({
          OPTIONAL: { required: false, default: 'default' },
        });
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value.OPTIONAL).toBe('default');
      });

      it('parses values with parser', () => {
        process.env.INT = '42';
        const result = validateEnv({
          INT: { required: true, parser: parseInt },
        });
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value.INT).toBe(42);
      });

      it('returns error for invalid parse', () => {
        process.env.INT = 'abc';
        const result = validateEnv({
          INT: { required: true, parser: parseInt },
        });
        expect(result.ok).toBe(false);
      });

      it('validates with validator', () => {
        process.env.PORT = '8080';
        const result = validateEnv({
          PORT: {
            required: true,
            parser: parseInt,
            validator: (v) => v > 0 && v < 65536,
          },
        });
        expect(result.ok).toBe(true);
      });

      it('returns error for failed validation', () => {
        process.env.PORT = '99999';
        const result = validateEnv({
          PORT: {
            required: true,
            parser: parseInt,
            validator: (v) => v > 0 && v < 65536,
          },
        });
        expect(result.ok).toBe(false);
      });
    });

    describe('formatEnvErrors', () => {
      it('formats errors', () => {
        const errors = [
          { variable: 'VAR1', message: 'missing' },
          { variable: 'VAR2', message: 'invalid' },
        ];
        const formatted = formatEnvErrors(errors);
        expect(formatted).toContain('VAR1');
        expect(formatted).toContain('VAR2');
      });
    });

    describe('validateEnvOrThrow', () => {
      it('returns values on success', () => {
        process.env.TEST = 'value';
        const result = validateEnvOrThrow({ TEST: { required: true } });
        expect(result.TEST).toBe('value');
      });

      it('throws on error', () => {
        delete process.env.MISSING;
        expect(() => validateEnvOrThrow({ MISSING: { required: true } })).toThrow();
      });
    });
  });

  describe('Environment Builders', () => {
    it('envString creates required string option', () => {
      const opt = envString('desc');
      expect(opt.required).toBe(true);
      expect(opt.description).toBe('desc');
    });

    it('envStringOptional creates optional string option', () => {
      const opt = envStringOptional('default', 'desc');
      expect(opt.required).toBe(false);
      expect(opt.default).toBe('default');
    });

    it('envInt creates required int option', () => {
      const opt = envInt();
      expect(opt.required).toBe(true);
      expect(opt.parser).toBe(parseInt);
    });

    it('envIntOptional creates optional int option', () => {
      const opt = envIntOptional(42);
      expect(opt.required).toBe(false);
      expect(opt.default).toBe(42);
    });

    it('envBool creates required bool option', () => {
      const opt = envBool();
      expect(opt.required).toBe(true);
      expect(opt.parser).toBe(parseBoolean);
    });

    it('envBoolOptional creates optional bool option', () => {
      const opt = envBoolOptional(true);
      expect(opt.required).toBe(false);
      expect(opt.default).toBe(true);
    });

    it('envUrl creates required URL option', () => {
      const opt = envUrl();
      expect(opt.required).toBe(true);
      expect(opt.parser).toBe(parseUrl);
    });

    it('envUrlOptional creates optional URL option', () => {
      const opt = envUrlOptional();
      expect(opt.required).toBe(false);
    });

    it('envEnum creates required enum option', () => {
      const opt = envEnum(['a', 'b', 'c']);
      expect(opt.required).toBe(true);
      expect(opt.parser?.('a')).toBe('a');
      expect(opt.parser?.('d')).toBeUndefined();
    });

    it('envEnumOptional creates optional enum option', () => {
      const opt = envEnumOptional(['a', 'b'], 'a');
      expect(opt.required).toBe(false);
      expect(opt.default).toBe('a');
    });
  });
});
