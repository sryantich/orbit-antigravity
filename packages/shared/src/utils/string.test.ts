import { describe, it, expect } from 'vitest';
import {
  capitalize,
  uncapitalize,
  camelCase,
  pascalCase,
  kebabCase,
  snakeCase,
  constantCase,
  titleCase,
  sentenceCase,
  padStart,
  padEnd,
  trim,
  trimStart,
  trimEnd,
  normalizeWhitespace,
  repeat,
  reverse,
  countOccurrences,
  replaceAll,
  startsWith,
  endsWith,
  includes,
  isBlank,
  isNotBlank,
  isAscii,
  isDigits,
  isAlpha,
  words,
  initials,
  head,
  tail,
  between,
  slugify,
  sanitizeFilename,
  template,
  escapeHtml,
  unescapeHtml,
  escapeRegExp,
  equalsIgnoreCase,
  naturalCompare,
  levenshteinDistance,
  similarity,
} from './string';

describe('String Utilities', () => {
  describe('Case Conversion', () => {
    describe('capitalize', () => {
      it('capitalizes first letter', () => {
        expect(capitalize('hello')).toBe('Hello');
        expect(capitalize('HELLO')).toBe('HELLO');
      });

      it('handles empty string', () => {
        expect(capitalize('')).toBe('');
      });
    });

    describe('uncapitalize', () => {
      it('lowercases first letter', () => {
        expect(uncapitalize('Hello')).toBe('hello');
        expect(uncapitalize('HELLO')).toBe('hELLO');
      });
    });

    describe('camelCase', () => {
      it('converts to camelCase', () => {
        expect(camelCase('hello world')).toBe('helloWorld');
        expect(camelCase('hello-world')).toBe('helloWorld');
        expect(camelCase('hello_world')).toBe('helloWorld');
        expect(camelCase('HelloWorld')).toBe('helloWorld');
      });
    });

    describe('pascalCase', () => {
      it('converts to PascalCase', () => {
        expect(pascalCase('hello world')).toBe('HelloWorld');
        expect(pascalCase('hello-world')).toBe('HelloWorld');
      });
    });

    describe('kebabCase', () => {
      it('converts to kebab-case', () => {
        expect(kebabCase('hello world')).toBe('hello-world');
        expect(kebabCase('helloWorld')).toBe('hello-world');
        expect(kebabCase('HelloWorld')).toBe('hello-world');
        expect(kebabCase('hello_world')).toBe('hello-world');
      });
    });

    describe('snakeCase', () => {
      it('converts to snake_case', () => {
        expect(snakeCase('hello world')).toBe('hello_world');
        expect(snakeCase('helloWorld')).toBe('hello_world');
        expect(snakeCase('hello-world')).toBe('hello_world');
      });
    });

    describe('constantCase', () => {
      it('converts to CONSTANT_CASE', () => {
        expect(constantCase('hello world')).toBe('HELLO_WORLD');
        expect(constantCase('helloWorld')).toBe('HELLO_WORLD');
      });
    });

    describe('titleCase', () => {
      it('converts to Title Case', () => {
        expect(titleCase('hello world')).toBe('Hello World');
        expect(titleCase('hello-world')).toBe('Hello World');
      });
    });

    describe('sentenceCase', () => {
      it('converts to Sentence case', () => {
        expect(sentenceCase('helloWorld')).toBe('Hello world');
        expect(sentenceCase('hello-world')).toBe('Hello world');
      });
    });
  });

  describe('String Manipulation', () => {
    describe('padStart', () => {
      it('pads string at start', () => {
        expect(padStart('5', 3, '0')).toBe('005');
        expect(padStart('hello', 10)).toBe('     hello');
      });
    });

    describe('padEnd', () => {
      it('pads string at end', () => {
        expect(padEnd('5', 3, '0')).toBe('500');
      });
    });

    describe('trim functions', () => {
      it('trims whitespace', () => {
        expect(trim('  hello  ')).toBe('hello');
        expect(trimStart('  hello  ')).toBe('hello  ');
        expect(trimEnd('  hello  ')).toBe('  hello');
      });
    });

    describe('normalizeWhitespace', () => {
      it('normalizes whitespace', () => {
        expect(normalizeWhitespace('  hello   world  ')).toBe('hello world');
        expect(normalizeWhitespace('hello\t\nworld')).toBe('hello world');
      });
    });

    describe('repeat', () => {
      it('repeats string', () => {
        expect(repeat('ab', 3)).toBe('ababab');
        expect(repeat('x', 0)).toBe('');
      });
    });

    describe('reverse', () => {
      it('reverses string', () => {
        expect(reverse('hello')).toBe('olleh');
        expect(reverse('')).toBe('');
      });
    });

    describe('countOccurrences', () => {
      it('counts occurrences', () => {
        expect(countOccurrences('hello world hello', 'hello')).toBe(2);
        expect(countOccurrences('aaa', 'a')).toBe(3);
        expect(countOccurrences('hello', '')).toBe(0);
      });
    });

    describe('replaceAll', () => {
      it('replaces all occurrences', () => {
        expect(replaceAll('hello world', ' ', '-')).toBe('hello-world');
        expect(replaceAll('aaa', 'a', 'b')).toBe('bbb');
      });
    });
  });

  describe('String Queries', () => {
    describe('startsWith/endsWith/includes', () => {
      it('checks string properties', () => {
        expect(startsWith('hello', 'he')).toBe(true);
        expect(endsWith('hello', 'lo')).toBe(true);
        expect(includes('hello', 'll')).toBe(true);
      });
    });

    describe('isBlank/isNotBlank', () => {
      it('checks blank strings', () => {
        expect(isBlank('')).toBe(true);
        expect(isBlank('   ')).toBe(true);
        expect(isBlank(null)).toBe(true);
        expect(isBlank('hello')).toBe(false);
        expect(isNotBlank('hello')).toBe(true);
      });
    });

    describe('isAscii', () => {
      it('checks ASCII', () => {
        expect(isAscii('hello')).toBe(true);
        expect(isAscii('héllo')).toBe(false);
      });
    });

    describe('isDigits', () => {
      it('checks digits only', () => {
        expect(isDigits('123')).toBe(true);
        expect(isDigits('12.3')).toBe(false);
        expect(isDigits('abc')).toBe(false);
      });
    });

    describe('isAlpha', () => {
      it('checks letters only', () => {
        expect(isAlpha('abc')).toBe(true);
        expect(isAlpha('abc123')).toBe(false);
      });
    });
  });

  describe('Extraction', () => {
    describe('words', () => {
      it('extracts words', () => {
        expect(words('hello world')).toEqual(['hello', 'world']);
        expect(words('hello-world_test')).toEqual(['hello', 'world', 'test']);
      });
    });

    describe('initials', () => {
      it('gets initials', () => {
        expect(initials('John Doe')).toBe('JD');
        expect(initials('Alice Bob Charlie', 3)).toBe('ABC');
      });
    });

    describe('head', () => {
      it('gets first N chars', () => {
        expect(head('hello', 2)).toBe('he');
      });
    });

    describe('tail', () => {
      it('gets last N chars', () => {
        expect(tail('hello', 2)).toBe('lo');
      });
    });

    describe('between', () => {
      it('extracts between delimiters', () => {
        expect(between('hello [world] test', '[', ']')).toBe('world');
        expect(between('no brackets', '[', ']')).toBe('');
      });
    });
  });

  describe('Slugification', () => {
    describe('slugify', () => {
      it('creates URL-safe slug', () => {
        expect(slugify('Hello World!')).toBe('hello-world');
        expect(slugify('  Multiple   Spaces  ')).toBe('multiple-spaces');
        expect(slugify('Special @#$ Characters')).toBe('special-characters');
      });
    });

    describe('sanitizeFilename', () => {
      it('creates safe filename', () => {
        expect(sanitizeFilename('file:name?.txt')).toBe('filename.txt');
        expect(sanitizeFilename('my file name')).toBe('my_file_name');
      });
    });
  });

  describe('Template Utilities', () => {
    describe('template', () => {
      it('interpolates values', () => {
        expect(template('Hello, {name}!', { name: 'World' })).toBe('Hello, World!');
        expect(template('{a} + {b} = {c}', { a: 1, b: 2, c: 3 })).toBe('1 + 2 = 3');
      });

      it('keeps unmatched placeholders', () => {
        expect(template('Hello, {name}!', {})).toBe('Hello, {name}!');
      });
    });

    describe('escapeHtml', () => {
      it('escapes HTML', () => {
        expect(escapeHtml('<div>"test" & \'more\'</div>')).toBe(
          '&lt;div&gt;&quot;test&quot; &amp; &#39;more&#39;&lt;/div&gt;'
        );
      });
    });

    describe('unescapeHtml', () => {
      it('unescapes HTML', () => {
        expect(unescapeHtml('&lt;div&gt;&amp;&quot;&#39;&lt;/div&gt;')).toBe('<div>&"\'</div>');
      });
    });

    describe('escapeRegExp', () => {
      it('escapes regex special chars', () => {
        expect(escapeRegExp('.*+?^${}()|[]\\')).toBe('\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\');
      });
    });
  });

  describe('Comparison', () => {
    describe('equalsIgnoreCase', () => {
      it('compares case-insensitively', () => {
        expect(equalsIgnoreCase('Hello', 'hello')).toBe(true);
        expect(equalsIgnoreCase('Hello', 'world')).toBe(false);
      });
    });

    describe('naturalCompare', () => {
      it('compares naturally', () => {
        const items = ['item10', 'item2', 'item1'];
        const sorted = items.sort(naturalCompare);
        expect(sorted).toEqual(['item1', 'item2', 'item10']);
      });
    });

    describe('levenshteinDistance', () => {
      it('calculates edit distance', () => {
        expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
        expect(levenshteinDistance('hello', 'hello')).toBe(0);
        expect(levenshteinDistance('', 'abc')).toBe(3);
      });
    });

    describe('similarity', () => {
      it('calculates similarity ratio', () => {
        expect(similarity('hello', 'hello')).toBe(1);
        expect(similarity('hello', 'hallo')).toBeCloseTo(0.8);
        expect(similarity('', '')).toBe(1);
      });
    });
  });
});
