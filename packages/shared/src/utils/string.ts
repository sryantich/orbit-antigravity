/**
 * String manipulation utilities
 */

// ============================================
// Case Conversion
// ============================================

/**
 * Capitalize the first letter of a string
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Lowercase the first letter of a string
 */
export function uncapitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toLowerCase() + str.slice(1);
}

/**
 * Convert string to camelCase
 */
export function camelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

/**
 * Convert string to PascalCase
 */
export function pascalCase(str: string): string {
  return capitalize(camelCase(str));
}

/**
 * Convert string to kebab-case
 */
export function kebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Convert string to snake_case
 */
export function snakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
}

/**
 * Convert string to CONSTANT_CASE
 */
export function constantCase(str: string): string {
  return snakeCase(str).toUpperCase();
}

/**
 * Convert string to Title Case
 */
export function titleCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Convert string to Sentence case
 */
export function sentenceCase(str: string): string {
  const result = str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .toLowerCase();
  return capitalize(result);
}

// ============================================
// String Manipulation
// ============================================

/**
 * Pad string on the left to reach target length
 */
export function padStart(str: string, length: number, char: string = ' '): string {
  return str.padStart(length, char);
}

/**
 * Pad string on the right to reach target length
 */
export function padEnd(str: string, length: number, char: string = ' '): string {
  return str.padEnd(length, char);
}

/**
 * Remove leading and trailing whitespace
 */
export function trim(str: string): string {
  return str.trim();
}

/**
 * Remove leading whitespace
 */
export function trimStart(str: string): string {
  return str.trimStart();
}

/**
 * Remove trailing whitespace
 */
export function trimEnd(str: string): string {
  return str.trimEnd();
}

/**
 * Remove extra whitespace and normalize to single spaces
 */
export function normalizeWhitespace(str: string): string {
  return str.replace(/\s+/g, ' ').trim();
}

/**
 * Repeat a string n times
 */
export function repeat(str: string, count: number): string {
  return str.repeat(Math.max(0, count));
}

/**
 * Reverse a string
 */
export function reverse(str: string): string {
  return str.split('').reverse().join('');
}

/**
 * Count occurrences of a substring
 */
export function countOccurrences(str: string, substr: string): number {
  if (!substr) return 0;
  let count = 0;
  let pos = 0;
  while ((pos = str.indexOf(substr, pos)) !== -1) {
    count++;
    pos += substr.length;
  }
  return count;
}

/**
 * Replace all occurrences of a substring
 */
export function replaceAll(str: string, search: string, replacement: string): string {
  return str.split(search).join(replacement);
}

// ============================================
// String Queries
// ============================================

/**
 * Check if string starts with prefix
 */
export function startsWith(str: string, prefix: string): boolean {
  return str.startsWith(prefix);
}

/**
 * Check if string ends with suffix
 */
export function endsWith(str: string, suffix: string): boolean {
  return str.endsWith(suffix);
}

/**
 * Check if string contains substring
 */
export function includes(str: string, substr: string): boolean {
  return str.includes(substr);
}

/**
 * Check if string is empty or only whitespace
 */
export function isBlank(str: string | null | undefined): boolean {
  return !str || str.trim() === '';
}

/**
 * Check if string is not empty and not only whitespace
 */
export function isNotBlank(str: string | null | undefined): boolean {
  return !isBlank(str);
}

/**
 * Check if string contains only ASCII characters
 */
export function isAscii(str: string): boolean {
  // eslint-disable-next-line no-control-regex
  return /^[\x00-\x7F]*$/.test(str);
}

/**
 * Check if string contains only digits
 */
export function isDigits(str: string): boolean {
  return /^\d+$/.test(str);
}

/**
 * Check if string contains only letters
 */
export function isAlpha(str: string): boolean {
  return /^[a-zA-Z]+$/.test(str);
}

// ============================================
// Extraction
// ============================================

/**
 * Extract words from a string
 */
export function words(str: string): string[] {
  return str.match(/[a-zA-Z0-9]+/g) || [];
}

/**
 * Get initials from a name
 */
export function initials(name: string, limit: number = 2): string {
  return words(name)
    .slice(0, limit)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

/**
 * Extract first N characters
 */
export function head(str: string, n: number): string {
  return str.slice(0, n);
}

/**
 * Extract last N characters
 */
export function tail(str: string, n: number): string {
  return str.slice(-n);
}

/**
 * Extract substring between two delimiters
 */
export function between(str: string, start: string, end: string): string {
  const startIndex = str.indexOf(start);
  if (startIndex === -1) return '';
  const endIndex = str.indexOf(end, startIndex + start.length);
  if (endIndex === -1) return '';
  return str.slice(startIndex + start.length, endIndex);
}

// ============================================
// Slugification
// ============================================

/**
 * Convert string to URL-safe slug
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars except spaces and hyphens
    .replace(/[\s_]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Convert string to filename-safe format
 */
export function sanitizeFilename(str: string): string {
  return (
    str
      // eslint-disable-next-line no-control-regex
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '') // Remove invalid filename chars
      .replace(/\s+/g, '_') // Replace spaces with underscores
      .replace(/_+/g, '_') // Replace multiple underscores with single
      .replace(/^[._]+|[._]+$/g, '')
  ); // Remove leading/trailing dots and underscores
}

// ============================================
// Template Utilities
// ============================================

/**
 * Simple string template interpolation
 * Usage: template('Hello, {name}!', { name: 'World' })
 */
export function template(str: string, data: Record<string, unknown>): string {
  return str.replace(/\{(\w+)\}/g, (_, key) => {
    const value = data[key];
    return value !== undefined ? String(value) : `{${key}}`;
  });
}

/**
 * Escape HTML special characters
 */
export function escapeHtml(str: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return str.replace(/[&<>"']/g, (char) => entities[char]);
}

/**
 * Unescape HTML entities
 */
export function unescapeHtml(str: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
  };
  return str.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => entities[entity] || entity);
}

/**
 * Escape regular expression special characters
 */
export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ============================================
// Comparison
// ============================================

/**
 * Compare strings case-insensitively
 */
export function equalsIgnoreCase(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/**
 * Compare strings for natural sorting
 */
export function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Calculate Levenshtein distance between two strings
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Calculate similarity ratio between two strings (0-1)
 */
export function similarity(a: string, b: string): number {
  const maxLength = Math.max(a.length, b.length);
  if (maxLength === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLength;
}
