/**
 * Color manipulation utilities
 * Supports hex, RGB, HSL formats
 */

// ============================================
// Types
// ============================================

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

export interface RGBA extends RGB {
  a: number; // 0-1
}

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface HSLA extends HSL {
  a: number; // 0-1
}

// ============================================
// Parsing
// ============================================

/**
 * Parse a hex color string to RGB
 */
export function hexToRgb(hex: string): RGB | null {
  const cleaned = hex.replace(/^#/, '');

  let r: number, g: number, b: number;

  if (cleaned.length === 3) {
    // Short form #RGB
    r = parseInt(cleaned[0] + cleaned[0], 16);
    g = parseInt(cleaned[1] + cleaned[1], 16);
    b = parseInt(cleaned[2] + cleaned[2], 16);
  } else if (cleaned.length === 6) {
    // Full form #RRGGBB
    r = parseInt(cleaned.slice(0, 2), 16);
    g = parseInt(cleaned.slice(2, 4), 16);
    b = parseInt(cleaned.slice(4, 6), 16);
  } else if (cleaned.length === 8) {
    // With alpha #RRGGBBAA (we ignore alpha here)
    r = parseInt(cleaned.slice(0, 2), 16);
    g = parseInt(cleaned.slice(2, 4), 16);
    b = parseInt(cleaned.slice(4, 6), 16);
  } else {
    return null;
  }

  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return null;
  }

  return { r, g, b };
}

/**
 * Parse a hex color with alpha to RGBA
 */
export function hexToRgba(hex: string): RGBA | null {
  const cleaned = hex.replace(/^#/, '');

  if (cleaned.length === 8) {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    const a = parseInt(cleaned.slice(6, 8), 16) / 255;
    return { ...rgb, a };
  }

  const rgb = hexToRgb(hex);
  return rgb ? { ...rgb, a: 1 } : null;
}

/**
 * Parse rgb() or rgba() string
 */
export function parseRgb(color: string): RGBA | null {
  const rgbMatch = color.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/
  );

  if (!rgbMatch) return null;

  const r = parseInt(rgbMatch[1], 10);
  const g = parseInt(rgbMatch[2], 10);
  const b = parseInt(rgbMatch[3], 10);
  const a = rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1;

  if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255 || a < 0 || a > 1) {
    return null;
  }

  return { r, g, b, a };
}

/**
 * Parse hsl() or hsla() string
 */
export function parseHsl(color: string): HSLA | null {
  const hslMatch = color.match(
    /^hsla?\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([\d.]+))?\s*\)$/
  );

  if (!hslMatch) return null;

  const h = parseInt(hslMatch[1], 10) % 360;
  const s = parseInt(hslMatch[2], 10);
  const l = parseInt(hslMatch[3], 10);
  const a = hslMatch[4] ? parseFloat(hslMatch[4]) : 1;

  if (s < 0 || s > 100 || l < 0 || l > 100 || a < 0 || a > 1) {
    return null;
  }

  return { h, s, l, a };
}

/**
 * Parse any color string to RGBA
 */
export function parseColor(color: string): RGBA | null {
  const trimmed = color.trim().toLowerCase();

  if (trimmed.startsWith('#')) {
    return hexToRgba(trimmed);
  }

  if (trimmed.startsWith('rgb')) {
    return parseRgb(trimmed);
  }

  if (trimmed.startsWith('hsl')) {
    const hsl = parseHsl(trimmed);
    if (!hsl) return null;
    const rgb = hslToRgb(hsl);
    return { ...rgb, a: hsl.a };
  }

  // Try named colors
  const named = NAMED_COLORS[trimmed];
  return named ? hexToRgba(named) : null;
}

// ============================================
// Formatting
// ============================================

/**
 * Convert RGB to hex string
 */
export function rgbToHex(rgb: RGB): string {
  const r = Math.round(clamp(rgb.r, 0, 255))
    .toString(16)
    .padStart(2, '0');
  const g = Math.round(clamp(rgb.g, 0, 255))
    .toString(16)
    .padStart(2, '0');
  const b = Math.round(clamp(rgb.b, 0, 255))
    .toString(16)
    .padStart(2, '0');
  return `#${r}${g}${b}`;
}

/**
 * Convert RGBA to hex string with alpha
 */
export function rgbaToHex(rgba: RGBA): string {
  const hex = rgbToHex(rgba);
  const a = Math.round(clamp(rgba.a, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}

/**
 * Convert RGB to rgb() string
 */
export function toRgbString(rgb: RGB): string {
  return `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`;
}

/**
 * Convert RGBA to rgba() string
 */
export function toRgbaString(rgba: RGBA): string {
  return `rgba(${Math.round(rgba.r)}, ${Math.round(rgba.g)}, ${Math.round(rgba.b)}, ${rgba.a})`;
}

/**
 * Convert HSL to hsl() string
 */
export function toHslString(hsl: HSL): string {
  return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
}

/**
 * Convert HSLA to hsla() string
 */
export function toHslaString(hsla: HSLA): string {
  return `hsla(${Math.round(hsla.h)}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%, ${hsla.a})`;
}

// ============================================
// Conversions
// ============================================

/**
 * Convert RGB to HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h: number;
  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      break;
    case g:
      h = ((b - r) / d + 2) / 6;
      break;
    default:
      h = ((r - g) / d + 4) / 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

/**
 * Convert HSL to RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  if (s === 0) {
    const gray = Math.round(l * 255);
    return { r: gray, g: gray, b: gray };
  }

  const hue2rgb = (p: number, q: number, t: number): number => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

// ============================================
// Manipulation
// ============================================

/**
 * Lighten a color
 */
export function lighten(color: string, amount: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const hsl = rgbToHsl(rgba);
  hsl.l = Math.min(100, hsl.l + amount);
  const rgb = hslToRgb(hsl);

  return rgbToHex(rgb);
}

/**
 * Darken a color
 */
export function darken(color: string, amount: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const hsl = rgbToHsl(rgba);
  hsl.l = Math.max(0, hsl.l - amount);
  const rgb = hslToRgb(hsl);

  return rgbToHex(rgb);
}

/**
 * Saturate a color
 */
export function saturate(color: string, amount: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const hsl = rgbToHsl(rgba);
  hsl.s = Math.min(100, hsl.s + amount);
  const rgb = hslToRgb(hsl);

  return rgbToHex(rgb);
}

/**
 * Desaturate a color
 */
export function desaturate(color: string, amount: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const hsl = rgbToHsl(rgba);
  hsl.s = Math.max(0, hsl.s - amount);
  const rgb = hslToRgb(hsl);

  return rgbToHex(rgb);
}

/**
 * Adjust hue
 */
export function adjustHue(color: string, degrees: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const hsl = rgbToHsl(rgba);
  hsl.h = (hsl.h + degrees + 360) % 360;
  const rgb = hslToRgb(hsl);

  return rgbToHex(rgb);
}

/**
 * Set alpha/opacity
 */
export function setAlpha(color: string, alpha: number): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  return toRgbaString({ ...rgba, a: clamp(alpha, 0, 1) });
}

/**
 * Mix two colors
 */
export function mix(color1: string, color2: string, weight: number = 0.5): string | null {
  const c1 = parseColor(color1);
  const c2 = parseColor(color2);
  if (!c1 || !c2) return null;

  const w = clamp(weight, 0, 1);

  return rgbToHex({
    r: Math.round(c1.r * (1 - w) + c2.r * w),
    g: Math.round(c1.g * (1 - w) + c2.g * w),
    b: Math.round(c1.b * (1 - w) + c2.b * w),
  });
}

/**
 * Invert a color
 */
export function invert(color: string): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  return rgbToHex({
    r: 255 - rgba.r,
    g: 255 - rgba.g,
    b: 255 - rgba.b,
  });
}

/**
 * Convert to grayscale
 */
export function grayscale(color: string): string | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  // Use luminance-based grayscale
  const gray = Math.round(rgba.r * 0.299 + rgba.g * 0.587 + rgba.b * 0.114);
  return rgbToHex({ r: gray, g: gray, b: gray });
}

/**
 * Get complementary color
 */
export function complement(color: string): string | null {
  return adjustHue(color, 180);
}

// ============================================
// Analysis
// ============================================

/**
 * Calculate luminance (0-1)
 */
export function luminance(color: string): number | null {
  const rgba = parseColor(color);
  if (!rgba) return null;

  const srgb = [rgba.r, rgba.g, rgba.b].map((c) => {
    const val = c / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

/**
 * Calculate contrast ratio between two colors
 */
export function contrast(color1: string, color2: string): number | null {
  const l1 = luminance(color1);
  const l2 = luminance(color2);
  if (l1 === null || l2 === null) return null;

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if color is dark
 */
export function isDark(color: string): boolean {
  const l = luminance(color);
  return l !== null && l < 0.5;
}

/**
 * Check if color is light
 */
export function isLight(color: string): boolean {
  const l = luminance(color);
  return l !== null && l >= 0.5;
}

/**
 * Get readable text color (black or white) for a background
 */
export function readableTextColor(background: string): string {
  return isDark(background) ? '#ffffff' : '#000000';
}

/**
 * Check if contrast meets WCAG AA standard (4.5:1 for normal text)
 */
export function meetsContrastAA(foreground: string, background: string): boolean {
  const ratio = contrast(foreground, background);
  return ratio !== null && ratio >= 4.5;
}

/**
 * Check if contrast meets WCAG AAA standard (7:1 for normal text)
 */
export function meetsContrastAAA(foreground: string, background: string): boolean {
  const ratio = contrast(foreground, background);
  return ratio !== null && ratio >= 7;
}

// ============================================
// Color Palettes
// ============================================

/**
 * Generate analogous colors
 */
export function analogous(color: string, count: number = 3): string[] {
  const results: string[] = [];
  const step = 30;

  for (let i = 0; i < count; i++) {
    const offset = (i - Math.floor(count / 2)) * step;
    const adjusted = adjustHue(color, offset);
    if (adjusted) results.push(adjusted);
  }

  return results;
}

/**
 * Generate triadic colors
 */
export function triadic(color: string): [string, string, string] | null {
  const c1 = adjustHue(color, 0);
  const c2 = adjustHue(color, 120);
  const c3 = adjustHue(color, 240);

  if (!c1 || !c2 || !c3) return null;
  return [c1, c2, c3];
}

/**
 * Generate tetradic (square) colors
 */
export function tetradic(color: string): [string, string, string, string] | null {
  const c1 = adjustHue(color, 0);
  const c2 = adjustHue(color, 90);
  const c3 = adjustHue(color, 180);
  const c4 = adjustHue(color, 270);

  if (!c1 || !c2 || !c3 || !c4) return null;
  return [c1, c2, c3, c4];
}

/**
 * Generate shades (darker variations)
 */
export function shades(color: string, count: number = 5): string[] {
  const results: string[] = [];
  const step = 100 / (count + 1);

  for (let i = 1; i <= count; i++) {
    const darkened = darken(color, i * step);
    if (darkened) results.push(darkened);
  }

  return results;
}

/**
 * Generate tints (lighter variations)
 */
export function tints(color: string, count: number = 5): string[] {
  const results: string[] = [];
  const rgba = parseColor(color);
  if (!rgba) return results;

  const hsl = rgbToHsl(rgba);
  const step = (100 - hsl.l) / (count + 1);

  for (let i = 1; i <= count; i++) {
    const lightened = lighten(color, i * step);
    if (lightened) results.push(lightened);
  }

  return results;
}

// ============================================
// Utility
// ============================================

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Validate if string is a valid color
 */
export function isValidColor(color: string): boolean {
  return parseColor(color) !== null;
}

/**
 * Common named colors
 */
const NAMED_COLORS: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#00ff00',
  blue: '#0000ff',
  yellow: '#ffff00',
  cyan: '#00ffff',
  magenta: '#ff00ff',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  maroon: '#800000',
  olive: '#808000',
  lime: '#00ff00',
  aqua: '#00ffff',
  teal: '#008080',
  navy: '#000080',
  fuchsia: '#ff00ff',
  purple: '#800080',
  orange: '#ffa500',
  pink: '#ffc0cb',
  brown: '#a52a2a',
  coral: '#ff7f50',
  gold: '#ffd700',
  indigo: '#4b0082',
  violet: '#ee82ee',
  crimson: '#dc143c',
  turquoise: '#40e0d0',
};
