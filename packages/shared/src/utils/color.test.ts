import { describe, it, expect } from 'vitest';
import {
  hexToRgb,
  hexToRgba,
  parseRgb,
  parseHsl,
  parseColor,
  rgbToHex,
  rgbaToHex,
  toRgbString,
  toRgbaString,
  toHslString,
  toHslaString,
  rgbToHsl,
  hslToRgb,
  lighten,
  darken,
  saturate,
  desaturate,
  adjustHue,
  setAlpha,
  mix,
  invert,
  grayscale,
  complement,
  luminance,
  contrast,
  isDark,
  isLight,
  readableTextColor,
  meetsContrastAA,
  meetsContrastAAA,
  analogous,
  triadic,
  tetradic,
  shades,
  tints,
  isValidColor,
} from './color';

describe('Color Utilities', () => {
  describe('hexToRgb', () => {
    it('parses 6-digit hex', () => {
      expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00ff00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000ff')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('parses 3-digit hex', () => {
      expect(hexToRgb('#f00')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#0f0')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#00f')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('parses hex without #', () => {
      expect(hexToRgb('ff0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('f00')).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('parses 8-digit hex (ignoring alpha)', () => {
      expect(hexToRgb('#ff000080')).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('returns null for invalid hex', () => {
      expect(hexToRgb('#gg0000')).toBeNull();
      expect(hexToRgb('#ff00')).toBeNull();
      expect(hexToRgb('')).toBeNull();
      expect(hexToRgb('#ff')).toBeNull();
    });
  });

  describe('hexToRgba', () => {
    it('parses hex with alpha', () => {
      expect(hexToRgba('#ff000080')).toEqual({ r: 255, g: 0, b: 0, a: 128 / 255 });
      expect(hexToRgba('#00ff00ff')).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    });

    it('defaults alpha to 1 for no-alpha hex', () => {
      expect(hexToRgba('#ff0000')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
      expect(hexToRgba('#f00')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    });

    it('returns null for invalid hex', () => {
      expect(hexToRgba('#gg0000')).toBeNull();
    });
  });

  describe('parseRgb', () => {
    it('parses rgb()', () => {
      expect(parseRgb('rgb(255, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
      expect(parseRgb('rgb(0, 128, 255)')).toEqual({ r: 0, g: 128, b: 255, a: 1 });
    });

    it('parses rgba()', () => {
      expect(parseRgb('rgba(255, 0, 0, 0.5)')).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
      expect(parseRgb('rgba(0, 0, 0, 0)')).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    });

    it('returns null for invalid formats', () => {
      expect(parseRgb('rgb(256, 0, 0)')).toBeNull();
      expect(parseRgb('rgba(0, 0, 0, 2)')).toBeNull();
      expect(parseRgb('rgb(-1, 0, 0)')).toBeNull();
      expect(parseRgb('not a color')).toBeNull();
    });
  });

  describe('parseHsl', () => {
    it('parses hsl()', () => {
      expect(parseHsl('hsl(0, 100%, 50%)')).toEqual({ h: 0, s: 100, l: 50, a: 1 });
      expect(parseHsl('hsl(180, 50%, 25%)')).toEqual({ h: 180, s: 50, l: 25, a: 1 });
    });

    it('parses hsla()', () => {
      expect(parseHsl('hsla(0, 100%, 50%, 0.5)')).toEqual({ h: 0, s: 100, l: 50, a: 0.5 });
    });

    it('wraps hue values over 360', () => {
      expect(parseHsl('hsl(720, 50%, 50%)')).toEqual({ h: 0, s: 50, l: 50, a: 1 });
    });

    it('returns null for invalid formats', () => {
      expect(parseHsl('hsl(0, 101%, 50%)')).toBeNull();
      expect(parseHsl('hsl(0, 50%, 101%)')).toBeNull();
      expect(parseHsl('hsla(0, 50%, 50%, 2)')).toBeNull();
      expect(parseHsl('not a color')).toBeNull();
    });
  });

  describe('parseColor', () => {
    it('parses hex colors', () => {
      expect(parseColor('#ff0000')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
      expect(parseColor('#F00')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    });

    it('parses rgb colors', () => {
      expect(parseColor('rgb(255, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    });

    it('parses hsl colors', () => {
      const result = parseColor('hsl(0, 100%, 50%)');
      expect(result).not.toBeNull();
      expect(result!.r).toBe(255);
      expect(result!.g).toBe(0);
      expect(result!.b).toBe(0);
    });

    it('parses named colors', () => {
      expect(parseColor('red')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
      expect(parseColor('WHITE')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
      expect(parseColor('  blue  ')).toEqual({ r: 0, g: 0, b: 255, a: 1 });
    });

    it('returns null for unknown colors', () => {
      expect(parseColor('notacolor')).toBeNull();
      expect(parseColor('')).toBeNull();
    });
  });

  describe('rgbToHex', () => {
    it('converts RGB to hex', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#ff0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00ff00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000ff');
      expect(rgbToHex({ r: 128, g: 64, b: 32 })).toBe('#804020');
    });

    it('clamps values', () => {
      expect(rgbToHex({ r: 300, g: -10, b: 128 })).toBe('#ff0080');
    });
  });

  describe('rgbaToHex', () => {
    it('converts RGBA to hex with alpha', () => {
      expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 1 })).toBe('#ff0000ff');
      expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 })).toBe('#ff000080');
      expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0 })).toBe('#ff000000');
    });
  });

  describe('toRgbString', () => {
    it('formats RGB as string', () => {
      expect(toRgbString({ r: 255, g: 128, b: 64 })).toBe('rgb(255, 128, 64)');
    });

    it('rounds values', () => {
      expect(toRgbString({ r: 255.6, g: 128.3, b: 64.9 })).toBe('rgb(256, 128, 65)');
    });
  });

  describe('toRgbaString', () => {
    it('formats RGBA as string', () => {
      expect(toRgbaString({ r: 255, g: 128, b: 64, a: 0.5 })).toBe('rgba(255, 128, 64, 0.5)');
    });
  });

  describe('toHslString', () => {
    it('formats HSL as string', () => {
      expect(toHslString({ h: 180, s: 50, l: 25 })).toBe('hsl(180, 50%, 25%)');
    });
  });

  describe('toHslaString', () => {
    it('formats HSLA as string', () => {
      expect(toHslaString({ h: 180, s: 50, l: 25, a: 0.8 })).toBe('hsla(180, 50%, 25%, 0.8)');
    });
  });

  describe('rgbToHsl', () => {
    it('converts primary colors', () => {
      expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
      expect(rgbToHsl({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, l: 50 });
      expect(rgbToHsl({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, l: 50 });
    });

    it('converts grayscale', () => {
      expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({
        h: 0,
        s: 0,
        l: expect.closeTo(50.2, 0),
      });
      expect(rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 });
      expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 });
    });
  });

  describe('hslToRgb', () => {
    it('converts primary colors', () => {
      expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
      expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
      expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
    });

    it('converts grayscale', () => {
      expect(hslToRgb({ h: 0, s: 0, l: 50 })).toEqual({ r: 128, g: 128, b: 128 });
      expect(hslToRgb({ h: 180, s: 0, l: 0 })).toEqual({ r: 0, g: 0, b: 0 });
      expect(hslToRgb({ h: 270, s: 0, l: 100 })).toEqual({ r: 255, g: 255, b: 255 });
    });
  });

  describe('rgbToHsl and hslToRgb roundtrip', () => {
    it('roundtrips correctly', () => {
      const original = { r: 100, g: 150, b: 200 };
      const hsl = rgbToHsl(original);
      const rgb = hslToRgb(hsl);
      expect(rgb.r).toBeCloseTo(original.r, 0);
      expect(rgb.g).toBeCloseTo(original.g, 0);
      expect(rgb.b).toBeCloseTo(original.b, 0);
    });
  });

  describe('lighten', () => {
    it('lightens a color', () => {
      const result = lighten('#800000', 20);
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBeGreaterThan(128);
    });

    it('caps at white', () => {
      const result = lighten('#ffffff', 20);
      expect(result).toBe('#ffffff');
    });

    it('returns null for invalid color', () => {
      expect(lighten('invalid', 20)).toBeNull();
    });
  });

  describe('darken', () => {
    it('darkens a color', () => {
      const result = darken('#ff0000', 20);
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBeLessThan(255);
    });

    it('caps at black', () => {
      const result = darken('#000000', 20);
      expect(result).toBe('#000000');
    });

    it('returns null for invalid color', () => {
      expect(darken('invalid', 20)).toBeNull();
    });
  });

  describe('saturate', () => {
    it('increases saturation', () => {
      const gray = '#808080';
      const result = saturate(gray, 50);
      expect(result).not.toBeNull();
    });

    it('returns null for invalid color', () => {
      expect(saturate('invalid', 20)).toBeNull();
    });
  });

  describe('desaturate', () => {
    it('decreases saturation', () => {
      const result = desaturate('#ff0000', 50);
      expect(result).not.toBeNull();
    });

    it('returns null for invalid color', () => {
      expect(desaturate('invalid', 20)).toBeNull();
    });
  });

  describe('adjustHue', () => {
    it('rotates hue', () => {
      const result = adjustHue('#ff0000', 120);
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.g).toBe(255); // Should be green
    });

    it('handles negative rotation', () => {
      const result = adjustHue('#00ff00', -120);
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBe(255); // Should be red
    });

    it('wraps around 360', () => {
      const result1 = adjustHue('#ff0000', 0);
      const result2 = adjustHue('#ff0000', 360);
      expect(result1).toBe(result2);
    });

    it('returns null for invalid color', () => {
      expect(adjustHue('invalid', 120)).toBeNull();
    });
  });

  describe('setAlpha', () => {
    it('sets alpha value', () => {
      expect(setAlpha('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
    });

    it('clamps alpha', () => {
      expect(setAlpha('#ff0000', 2)).toBe('rgba(255, 0, 0, 1)');
      expect(setAlpha('#ff0000', -1)).toBe('rgba(255, 0, 0, 0)');
    });

    it('returns null for invalid color', () => {
      expect(setAlpha('invalid', 0.5)).toBeNull();
    });
  });

  describe('mix', () => {
    it('mixes two colors equally', () => {
      const result = mix('#ff0000', '#0000ff', 0.5);
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBe(128);
      expect(parsed!.b).toBe(128);
    });

    it('uses weight parameter', () => {
      expect(mix('#ff0000', '#0000ff', 0)).toBe('#ff0000');
      expect(mix('#ff0000', '#0000ff', 1)).toBe('#0000ff');
    });

    it('returns null for invalid colors', () => {
      expect(mix('invalid', '#0000ff', 0.5)).toBeNull();
      expect(mix('#ff0000', 'invalid', 0.5)).toBeNull();
    });
  });

  describe('invert', () => {
    it('inverts colors', () => {
      expect(invert('#ffffff')).toBe('#000000');
      expect(invert('#000000')).toBe('#ffffff');
      expect(invert('#ff0000')).toBe('#00ffff');
    });

    it('returns null for invalid color', () => {
      expect(invert('invalid')).toBeNull();
    });
  });

  describe('grayscale', () => {
    it('converts to grayscale', () => {
      const result = grayscale('#ff0000');
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBe(parsed!.g);
      expect(parsed!.g).toBe(parsed!.b);
    });

    it('preserves already gray colors', () => {
      expect(grayscale('#808080')).toBe('#808080');
    });

    it('returns null for invalid color', () => {
      expect(grayscale('invalid')).toBeNull();
    });
  });

  describe('complement', () => {
    it('returns complementary color', () => {
      const result = complement('#ff0000');
      expect(result).not.toBeNull();
      const parsed = parseColor(result!);
      expect(parsed!.r).toBe(0);
      expect(parsed!.g).toBe(255);
      expect(parsed!.b).toBe(255); // Cyan
    });

    it('returns null for invalid color', () => {
      expect(complement('invalid')).toBeNull();
    });
  });

  describe('luminance', () => {
    it('calculates luminance', () => {
      expect(luminance('#ffffff')).toBeCloseTo(1, 2);
      expect(luminance('#000000')).toBeCloseTo(0, 2);
    });

    it('calculates relative luminance correctly', () => {
      const red = luminance('#ff0000');
      const green = luminance('#00ff00');
      const blue = luminance('#0000ff');
      expect(green).toBeGreaterThan(red!);
      expect(red).toBeGreaterThan(blue!);
    });

    it('returns null for invalid color', () => {
      expect(luminance('invalid')).toBeNull();
    });
  });

  describe('contrast', () => {
    it('calculates contrast ratio', () => {
      const ratio = contrast('#ffffff', '#000000');
      expect(ratio).toBeCloseTo(21, 0);
    });

    it('is symmetric', () => {
      const ratio1 = contrast('#ff0000', '#00ff00');
      const ratio2 = contrast('#00ff00', '#ff0000');
      expect(ratio1).toBeCloseTo(ratio2!, 5);
    });

    it('returns null for invalid colors', () => {
      expect(contrast('invalid', '#000000')).toBeNull();
      expect(contrast('#ffffff', 'invalid')).toBeNull();
    });
  });

  describe('isDark', () => {
    it('identifies dark colors', () => {
      expect(isDark('#000000')).toBe(true);
      expect(isDark('#333333')).toBe(true);
      expect(isDark('#800000')).toBe(true);
    });

    it('identifies light colors as not dark', () => {
      expect(isDark('#ffffff')).toBe(false);
      expect(isDark('#ffff00')).toBe(false);
    });
  });

  describe('isLight', () => {
    it('identifies light colors', () => {
      expect(isLight('#ffffff')).toBe(true);
      expect(isLight('#ffff00')).toBe(true);
    });

    it('identifies dark colors as not light', () => {
      expect(isLight('#000000')).toBe(false);
      expect(isLight('#333333')).toBe(false);
    });
  });

  describe('readableTextColor', () => {
    it('returns white for dark backgrounds', () => {
      expect(readableTextColor('#000000')).toBe('#ffffff');
      expect(readableTextColor('#333333')).toBe('#ffffff');
      expect(readableTextColor('#800000')).toBe('#ffffff');
    });

    it('returns black for light backgrounds', () => {
      expect(readableTextColor('#ffffff')).toBe('#000000');
      expect(readableTextColor('#ffff00')).toBe('#000000');
    });
  });

  describe('meetsContrastAA', () => {
    it('validates WCAG AA compliance', () => {
      expect(meetsContrastAA('#ffffff', '#000000')).toBe(true);
      expect(meetsContrastAA('#ffffff', '#595959')).toBe(true); // ~7:1 ratio
    });

    it('rejects insufficient contrast', () => {
      expect(meetsContrastAA('#ffffff', '#aaaaaa')).toBe(false);
      expect(meetsContrastAA('#ffffff', '#777777')).toBe(false); // ~4.49:1 ratio, just under AA
    });
  });

  describe('meetsContrastAAA', () => {
    it('validates WCAG AAA compliance', () => {
      expect(meetsContrastAAA('#ffffff', '#000000')).toBe(true);
    });

    it('rejects insufficient contrast', () => {
      expect(meetsContrastAAA('#ffffff', '#777777')).toBe(false);
    });
  });

  describe('analogous', () => {
    it('generates analogous colors', () => {
      const colors = analogous('#ff0000', 3);
      expect(colors).toHaveLength(3);
      expect(colors[1]).toBe('#ff0000'); // Center is original
    });

    it('handles custom count', () => {
      const colors = analogous('#ff0000', 5);
      expect(colors).toHaveLength(5);
    });
  });

  describe('triadic', () => {
    it('generates triadic colors', () => {
      const colors = triadic('#ff0000');
      expect(colors).not.toBeNull();
      expect(colors).toHaveLength(3);
    });

    it('returns null for invalid color', () => {
      expect(triadic('invalid')).toBeNull();
    });
  });

  describe('tetradic', () => {
    it('generates tetradic colors', () => {
      const colors = tetradic('#ff0000');
      expect(colors).not.toBeNull();
      expect(colors).toHaveLength(4);
    });

    it('returns null for invalid color', () => {
      expect(tetradic('invalid')).toBeNull();
    });
  });

  describe('shades', () => {
    it('generates shades', () => {
      const result = shades('#ffcc80', 5);
      expect(result).toHaveLength(5);
      const originalLuminance = luminance('#ffcc80')!;
      result.forEach((shade) => {
        // Each shade should be darker than the original
        expect(luminance(shade)!).toBeLessThan(originalLuminance);
      });
    });

    it('progressively darkens', () => {
      // Use a light color to ensure visible progression without hitting black
      const result = shades('#ffcc80', 3);
      const luminances = result.map((c) => luminance(c)!);
      for (let i = 1; i < luminances.length; i++) {
        expect(luminances[i]).toBeLessThan(luminances[i - 1]);
      }
    });
  });

  describe('tints', () => {
    it('generates tints', () => {
      const result = tints('#800000', 5);
      expect(result).toHaveLength(5);
    });

    it('progressively lightens', () => {
      const result = tints('#800000', 3);
      const luminances = result.map((c) => luminance(c)!);
      for (let i = 1; i < luminances.length; i++) {
        expect(luminances[i]).toBeGreaterThan(luminances[i - 1]);
      }
    });

    it('returns empty for invalid color', () => {
      expect(tints('invalid', 5)).toEqual([]);
    });
  });

  describe('isValidColor', () => {
    it('validates valid colors', () => {
      expect(isValidColor('#ff0000')).toBe(true);
      expect(isValidColor('rgb(255, 0, 0)')).toBe(true);
      expect(isValidColor('hsl(0, 100%, 50%)')).toBe(true);
      expect(isValidColor('red')).toBe(true);
    });

    it('rejects invalid colors', () => {
      expect(isValidColor('notacolor')).toBe(false);
      expect(isValidColor('')).toBe(false);
      expect(isValidColor('#gggggg')).toBe(false);
    });
  });
});
