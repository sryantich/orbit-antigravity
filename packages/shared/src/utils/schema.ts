/**
 * Simple schema validation utilities
 * Provides runtime type validation without external dependencies
 */

// ============================================
// Types
// ============================================

export type SchemaType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'object'
  | 'array'
  | 'null'
  | 'undefined'
  | 'any';

export interface ValidationError {
  path: string;
  message: string;
  expected?: string;
  received?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface SchemaDefinition {
  type?: SchemaType | SchemaType[];
  required?: boolean;
  nullable?: boolean;
  default?: unknown;
  enum?: unknown[];
  pattern?: RegExp | string;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  integer?: boolean;
  positive?: boolean;
  items?: SchemaDefinition;
  properties?: Record<string, SchemaDefinition>;
  additionalProperties?: boolean | SchemaDefinition;
  custom?: (value: unknown, path: string) => ValidationError | null;
}

export type Schema<T = unknown> = SchemaDefinition & { _type?: T };

// ============================================
// Schema Builders
// ============================================

/**
 * Create a string schema
 */
export function string(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return { type: 'string', ...options };
}

/**
 * Create a number schema
 */
export function number(options: Partial<SchemaDefinition> = {}): Schema<number> {
  return { type: 'number', ...options };
}

/**
 * Create an integer schema
 */
export function integer(options: Partial<SchemaDefinition> = {}): Schema<number> {
  return { type: 'number', integer: true, ...options };
}

/**
 * Create a boolean schema
 */
export function boolean(options: Partial<SchemaDefinition> = {}): Schema<boolean> {
  return { type: 'boolean', ...options };
}

/**
 * Create an array schema
 */
export function array<T>(
  items?: SchemaDefinition,
  options: Partial<SchemaDefinition> = {}
): Schema<T[]> {
  return { type: 'array', items, ...options };
}

/**
 * Create an object schema
 */
export function object<T extends Record<string, unknown>>(
  properties?: Record<string, SchemaDefinition>,
  options: Partial<SchemaDefinition> = {}
): Schema<T> {
  return { type: 'object', properties, ...options };
}

/**
 * Create an enum schema
 */
export function enumOf<T extends string | number>(
  values: readonly T[],
  options: Partial<SchemaDefinition> = {}
): Schema<T> {
  return { enum: values as unknown[], ...options };
}

/**
 * Create a literal schema
 */
export function literal<T extends string | number | boolean>(
  value: T,
  options: Partial<SchemaDefinition> = {}
): Schema<T> {
  return { enum: [value], ...options };
}

/**
 * Make a schema optional
 */
export function optional<T>(schema: Schema<T>): Schema<T | undefined> {
  return { ...schema, required: false };
}

/**
 * Make a schema nullable
 */
export function nullable<T>(schema: Schema<T>): Schema<T | null> {
  return { ...schema, nullable: true };
}

/**
 * Add default value to schema
 */
export function withDefault<T>(schema: Schema<T>, defaultValue: T): Schema<T> {
  return { ...schema, default: defaultValue };
}

// ============================================
// Validation
// ============================================

/**
 * Validate a value against a schema
 */
export function validate(
  value: unknown,
  schema: SchemaDefinition,
  path: string = ''
): ValidationResult {
  const errors: ValidationError[] = [];

  // Handle undefined
  if (value === undefined) {
    if (schema.required !== false && schema.default === undefined) {
      errors.push({
        path: path || 'root',
        message: 'Value is required',
        expected: 'value',
        received: 'undefined',
      });
    }
    return { valid: errors.length === 0, errors };
  }

  // Handle null
  if (value === null) {
    if (!schema.nullable) {
      errors.push({
        path: path || 'root',
        message: 'Value cannot be null',
        expected: schema.type?.toString() || 'non-null',
        received: 'null',
      });
    }
    return { valid: errors.length === 0, errors };
  }

  // Check enum
  if (schema.enum !== undefined) {
    if (!schema.enum.includes(value)) {
      errors.push({
        path: path || 'root',
        message: `Value must be one of: ${schema.enum.join(', ')}`,
        expected: schema.enum.join(' | '),
        received: String(value),
      });
      return { valid: false, errors };
    }
  }

  // Check type
  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actualType = getType(value);

    if (!types.includes('any') && !types.includes(actualType)) {
      errors.push({
        path: path || 'root',
        message: `Expected ${types.join(' | ')}, got ${actualType}`,
        expected: types.join(' | '),
        received: actualType,
      });
      return { valid: false, errors };
    }
  }

  // String validations
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push({
        path: path || 'root',
        message: `String must be at least ${schema.minLength} characters`,
        expected: `>= ${schema.minLength} chars`,
        received: `${value.length} chars`,
      });
    }

    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push({
        path: path || 'root',
        message: `String must be at most ${schema.maxLength} characters`,
        expected: `<= ${schema.maxLength} chars`,
        received: `${value.length} chars`,
      });
    }

    if (schema.pattern !== undefined) {
      const regex =
        typeof schema.pattern === 'string' ? new RegExp(schema.pattern) : schema.pattern;

      if (!regex.test(value)) {
        errors.push({
          path: path || 'root',
          message: `String must match pattern ${regex.toString()}`,
          expected: regex.toString(),
          received: value,
        });
      }
    }
  }

  // Number validations
  if (typeof value === 'number') {
    if (schema.integer && !Number.isInteger(value)) {
      errors.push({
        path: path || 'root',
        message: 'Value must be an integer',
        expected: 'integer',
        received: String(value),
      });
    }

    if (schema.positive && value <= 0) {
      errors.push({
        path: path || 'root',
        message: 'Value must be positive',
        expected: '> 0',
        received: String(value),
      });
    }

    if (schema.min !== undefined && value < schema.min) {
      errors.push({
        path: path || 'root',
        message: `Value must be >= ${schema.min}`,
        expected: `>= ${schema.min}`,
        received: String(value),
      });
    }

    if (schema.max !== undefined && value > schema.max) {
      errors.push({
        path: path || 'root',
        message: `Value must be <= ${schema.max}`,
        expected: `<= ${schema.max}`,
        received: String(value),
      });
    }
  }

  // Array validations
  if (Array.isArray(value)) {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push({
        path: path || 'root',
        message: `Array must have at least ${schema.minLength} items`,
        expected: `>= ${schema.minLength} items`,
        received: `${value.length} items`,
      });
    }

    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push({
        path: path || 'root',
        message: `Array must have at most ${schema.maxLength} items`,
        expected: `<= ${schema.maxLength} items`,
        received: `${value.length} items`,
      });
    }

    if (schema.items) {
      for (let i = 0; i < value.length; i++) {
        const itemPath = path ? `${path}[${i}]` : `[${i}]`;
        const itemResult = validate(value[i], schema.items, itemPath);
        errors.push(...itemResult.errors);
      }
    }
  }

  // Object validations
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;

    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        const propPath = path ? `${path}.${key}` : key;
        const propValue = obj[key];

        if (propValue === undefined && propSchema.required !== false) {
          if (propSchema.default === undefined) {
            errors.push({
              path: propPath,
              message: 'Property is required',
              expected: 'value',
              received: 'undefined',
            });
          }
        } else if (propValue !== undefined) {
          const propResult = validate(propValue, propSchema, propPath);
          errors.push(...propResult.errors);
        }
      }
    }

    // Check additional properties
    if (schema.additionalProperties !== undefined && schema.properties) {
      const definedKeys = new Set(Object.keys(schema.properties));

      for (const key of Object.keys(obj)) {
        if (!definedKeys.has(key)) {
          if (schema.additionalProperties === false) {
            const propPath = path ? `${path}.${key}` : key;
            errors.push({
              path: propPath,
              message: 'Additional property not allowed',
              expected: 'no additional properties',
              received: key,
            });
          } else if (typeof schema.additionalProperties === 'object') {
            const propPath = path ? `${path}.${key}` : key;
            const propResult = validate(obj[key], schema.additionalProperties, propPath);
            errors.push(...propResult.errors);
          }
        }
      }
    }
  }

  // Custom validation
  if (schema.custom) {
    const customError = schema.custom(value, path || 'root');
    if (customError) {
      errors.push(customError);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate and throw on error
 */
export function validateOrThrow(
  value: unknown,
  schema: SchemaDefinition,
  errorMessage?: string
): void {
  const result = validate(value, schema);
  if (!result.valid) {
    const messages = result.errors.map((e) => `${e.path}: ${e.message}`);
    throw new Error(errorMessage || `Validation failed:\n${messages.join('\n')}`);
  }
}

/**
 * Check if value is valid (returns boolean)
 */
export function isValid(value: unknown, schema: SchemaDefinition): boolean {
  return validate(value, schema).valid;
}

/**
 * Apply defaults to a value based on schema
 */
export function applyDefaults<T>(value: T, schema: SchemaDefinition): T {
  if (value === undefined && schema.default !== undefined) {
    return schema.default as T;
  }

  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return value;
  }

  const obj = { ...value } as Record<string, unknown>;

  if (schema.properties) {
    for (const [key, propSchema] of Object.entries(schema.properties)) {
      if (obj[key] === undefined && propSchema.default !== undefined) {
        obj[key] = propSchema.default;
      } else if (obj[key] !== undefined && propSchema.properties) {
        obj[key] = applyDefaults(obj[key], propSchema);
      }
    }
  }

  return obj as T;
}

/**
 * Strip unknown properties based on schema
 */
export function stripUnknown<T extends Record<string, unknown>>(
  value: T,
  schema: SchemaDefinition
): Partial<T> {
  if (typeof value !== 'object' || value === null || !schema.properties) {
    return value;
  }

  const result: Partial<T> = {};
  const knownKeys = new Set(Object.keys(schema.properties));

  for (const [key, val] of Object.entries(value)) {
    if (knownKeys.has(key)) {
      const propSchema = schema.properties[key];
      if (typeof val === 'object' && val !== null && propSchema.properties) {
        (result as Record<string, unknown>)[key] = stripUnknown(
          val as Record<string, unknown>,
          propSchema
        );
      } else {
        (result as Record<string, unknown>)[key] = val;
      }
    }
  }

  return result;
}

// ============================================
// Helper Functions
// ============================================

/**
 * Get the type of a value
 */
function getType(value: unknown): SchemaType {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return 'array';
  return typeof value as SchemaType;
}

/**
 * Format validation errors as string
 */
export function formatErrors(errors: ValidationError[]): string {
  return errors.map((e) => `${e.path}: ${e.message}`).join('\n');
}

/**
 * Get first error message
 */
export function getFirstError(result: ValidationResult): string | null {
  return result.errors.length > 0 ? result.errors[0].message : null;
}

// ============================================
// Common Validators
// ============================================

/**
 * Email validator
 */
export function email(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return {
    type: 'string',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    ...options,
  };
}

/**
 * URL validator
 */
export function url(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return {
    type: 'string',
    custom: (value, path) => {
      if (typeof value !== 'string') return null;
      try {
        new URL(value);
        return null;
      } catch {
        return { path, message: 'Invalid URL format' };
      }
    },
    ...options,
  };
}

/**
 * UUID validator
 */
export function uuid(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return {
    type: 'string',
    pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    ...options,
  };
}

/**
 * ISO date string validator
 */
export function dateString(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return {
    type: 'string',
    custom: (value, path) => {
      if (typeof value !== 'string') return null;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return { path, message: 'Invalid date format' };
      }
      return null;
    },
    ...options,
  };
}

/**
 * Non-empty string validator
 */
export function nonEmptyString(options: Partial<SchemaDefinition> = {}): Schema<string> {
  return {
    type: 'string',
    minLength: 1,
    ...options,
  };
}

/**
 * Positive integer validator
 */
export function positiveInteger(options: Partial<SchemaDefinition> = {}): Schema<number> {
  return {
    type: 'number',
    integer: true,
    positive: true,
    ...options,
  };
}

/**
 * Non-negative integer validator
 */
export function nonNegativeInteger(options: Partial<SchemaDefinition> = {}): Schema<number> {
  return {
    type: 'number',
    integer: true,
    min: 0,
    ...options,
  };
}

// ============================================
// Schema Composition
// ============================================

/**
 * Create a union schema (value must match one of the schemas)
 */
export function oneOf(...schemas: SchemaDefinition[]): Schema<unknown> {
  return {
    custom: (value, path) => {
      for (const schema of schemas) {
        const result = validate(value, schema, path);
        if (result.valid) {
          return null;
        }
      }
      return {
        path,
        message: 'Value does not match any of the allowed schemas',
      };
    },
  };
}

/**
 * Create an intersection schema (value must match all schemas)
 */
export function allOf(...schemas: SchemaDefinition[]): Schema<unknown> {
  return {
    custom: (value, path) => {
      for (const schema of schemas) {
        const result = validate(value, schema, path);
        if (!result.valid) {
          return result.errors[0];
        }
      }
      return null;
    },
  };
}

/**
 * Create a conditional schema
 */
export function when(
  condition: (value: unknown) => boolean,
  thenSchema: SchemaDefinition,
  elseSchema?: SchemaDefinition
): Schema<unknown> {
  return {
    custom: (value, path) => {
      if (condition(value)) {
        const result = validate(value, thenSchema, path);
        return result.valid ? null : result.errors[0];
      }
      if (elseSchema) {
        const result = validate(value, elseSchema, path);
        return result.valid ? null : result.errors[0];
      }
      return null;
    },
  };
}
