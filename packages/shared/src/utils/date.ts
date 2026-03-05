/**
 * Date and time manipulation utilities
 */

import { Time } from '../constants/index.js';

// ============================================
// Date Creation
// ============================================

/**
 * Create a date from various input types
 */
export function toDate(value: Date | string | number): Date {
  if (value instanceof Date) return value;
  return new Date(value);
}

/**
 * Get current date/time
 */
export function now(): Date {
  return new Date();
}

/**
 * Get today's date at midnight (start of day)
 */
export function today(): Date {
  return startOfDay(new Date());
}

/**
 * Get tomorrow's date at midnight
 */
export function tomorrow(): Date {
  return addDays(today(), 1);
}

/**
 * Get yesterday's date at midnight
 */
export function yesterday(): Date {
  return addDays(today(), -1);
}

// ============================================
// Date Arithmetic
// ============================================

/**
 * Add milliseconds to a date
 */
export function addMilliseconds(date: Date, ms: number): Date {
  return new Date(date.getTime() + ms);
}

/**
 * Add seconds to a date
 */
export function addSeconds(date: Date, seconds: number): Date {
  return addMilliseconds(date, seconds * Time.SECOND);
}

/**
 * Add minutes to a date
 */
export function addMinutes(date: Date, minutes: number): Date {
  return addMilliseconds(date, minutes * Time.MINUTE);
}

/**
 * Add hours to a date
 */
export function addHours(date: Date, hours: number): Date {
  return addMilliseconds(date, hours * Time.HOUR);
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  return addMilliseconds(date, days * Time.DAY);
}

/**
 * Add weeks to a date
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addMilliseconds(date, weeks * Time.WEEK);
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Add years to a date
 */
export function addYears(date: Date, years: number): Date {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
}

/**
 * Subtract milliseconds from a date
 */
export function subMilliseconds(date: Date, ms: number): Date {
  return addMilliseconds(date, -ms);
}

/**
 * Subtract days from a date
 */
export function subDays(date: Date, days: number): Date {
  return addDays(date, -days);
}

/**
 * Subtract months from a date
 */
export function subMonths(date: Date, months: number): Date {
  return addMonths(date, -months);
}

/**
 * Subtract years from a date
 */
export function subYears(date: Date, years: number): Date {
  return addYears(date, -years);
}

// ============================================
// Date Parts
// ============================================

/**
 * Get start of day (midnight)
 */
export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of day (23:59:59.999)
 */
export function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get start of week (Sunday)
 */
export function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() - day);
  return startOfDay(result);
}

/**
 * Get end of week (Saturday)
 */
export function endOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (6 - day));
  return endOfDay(result);
}

/**
 * Get start of month
 */
export function startOfMonth(date: Date): Date {
  const result = new Date(date);
  result.setDate(1);
  return startOfDay(result);
}

/**
 * Get end of month
 */
export function endOfMonth(date: Date): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + 1, 0);
  return endOfDay(result);
}

/**
 * Get start of year
 */
export function startOfYear(date: Date): Date {
  const result = new Date(date);
  result.setMonth(0, 1);
  return startOfDay(result);
}

/**
 * Get end of year
 */
export function endOfYear(date: Date): Date {
  const result = new Date(date);
  result.setMonth(11, 31);
  return endOfDay(result);
}

// ============================================
// Date Comparison
// ============================================

/**
 * Check if two dates are the same day
 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Check if two dates are the same month
 */
export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/**
 * Check if two dates are the same year
 */
export function isSameYear(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear();
}

/**
 * Check if date is before another date
 */
export function isBefore(date: Date, compare: Date): boolean {
  return date.getTime() < compare.getTime();
}

/**
 * Check if date is after another date
 */
export function isAfter(date: Date, compare: Date): boolean {
  return date.getTime() > compare.getTime();
}

/**
 * Check if date is between two dates (inclusive)
 */
export function isBetween(date: Date, start: Date, end: Date): boolean {
  const time = date.getTime();
  return time >= start.getTime() && time <= end.getTime();
}

/**
 * Check if date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if date is in the past
 */
export function isPast(date: Date): boolean {
  return isBefore(date, new Date());
}

/**
 * Check if date is in the future
 */
export function isFuture(date: Date): boolean {
  return isAfter(date, new Date());
}

/**
 * Check if year is a leap year
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Check if date is a weekend (Saturday or Sunday)
 */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * Check if date is a weekday (Monday-Friday)
 */
export function isWeekday(date: Date): boolean {
  return !isWeekend(date);
}

// ============================================
// Date Differences
// ============================================

/**
 * Get difference in milliseconds
 */
export function diffInMilliseconds(a: Date, b: Date): number {
  return Math.abs(a.getTime() - b.getTime());
}

/**
 * Get difference in seconds
 */
export function diffInSeconds(a: Date, b: Date): number {
  return Math.floor(diffInMilliseconds(a, b) / Time.SECOND);
}

/**
 * Get difference in minutes
 */
export function diffInMinutes(a: Date, b: Date): number {
  return Math.floor(diffInMilliseconds(a, b) / Time.MINUTE);
}

/**
 * Get difference in hours
 */
export function diffInHours(a: Date, b: Date): number {
  return Math.floor(diffInMilliseconds(a, b) / Time.HOUR);
}

/**
 * Get difference in days
 */
export function diffInDays(a: Date, b: Date): number {
  return Math.floor(diffInMilliseconds(a, b) / Time.DAY);
}

/**
 * Get difference in weeks
 */
export function diffInWeeks(a: Date, b: Date): number {
  return Math.floor(diffInMilliseconds(a, b) / Time.WEEK);
}

/**
 * Get difference in calendar months
 */
export function diffInMonths(a: Date, b: Date): number {
  const [later, earlier] = a > b ? [a, b] : [b, a];
  const yearDiff = later.getFullYear() - earlier.getFullYear();
  const monthDiff = later.getMonth() - earlier.getMonth();
  return yearDiff * 12 + monthDiff;
}

/**
 * Get difference in calendar years
 */
export function diffInYears(a: Date, b: Date): number {
  return Math.abs(a.getFullYear() - b.getFullYear());
}

// ============================================
// Date Getters
// ============================================

/**
 * Get day of month (1-31)
 */
export function getDay(date: Date): number {
  return date.getDate();
}

/**
 * Get day of week (0=Sunday, 6=Saturday)
 */
export function getDayOfWeek(date: Date): number {
  return date.getDay();
}

/**
 * Get day of year (1-366)
 */
export function getDayOfYear(date: Date): number {
  const start = startOfYear(date);
  return Math.floor(diffInMilliseconds(date, start) / Time.DAY) + 1;
}

/**
 * Get week of year (1-53)
 */
export function getWeekOfYear(date: Date): number {
  const start = startOfYear(date);
  const dayOfYear = getDayOfYear(date);
  const startDay = start.getDay();
  return Math.ceil((dayOfYear + startDay) / 7);
}

/**
 * Get month (0-11)
 */
export function getMonth(date: Date): number {
  return date.getMonth();
}

/**
 * Get year
 */
export function getYear(date: Date): number {
  return date.getFullYear();
}

/**
 * Get number of days in month
 */
export function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Get number of days in year
 */
export function getDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

// ============================================
// Date Ranges
// ============================================

/**
 * Get array of dates between two dates
 */
export function eachDayOfInterval(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  let current = startOfDay(start);
  const endDay = startOfDay(end);

  while (current <= endDay) {
    dates.push(current);
    current = addDays(current, 1);
  }

  return dates;
}

/**
 * Get min date from array
 */
export function minDate(dates: Date[]): Date | undefined {
  if (dates.length === 0) return undefined;
  return dates.reduce((min, d) => (d < min ? d : min));
}

/**
 * Get max date from array
 */
export function maxDate(dates: Date[]): Date | undefined {
  if (dates.length === 0) return undefined;
  return dates.reduce((max, d) => (d > max ? d : max));
}

/**
 * Clamp date to range
 */
export function clampDate(date: Date, min: Date, max: Date): Date {
  if (date < min) return min;
  if (date > max) return max;
  return date;
}

// ============================================
// Timezone
// ============================================

/**
 * Get timezone offset in minutes
 */
export function getTimezoneOffset(date: Date = new Date()): number {
  return date.getTimezoneOffset();
}

/**
 * Convert to UTC
 */
export function toUTC(date: Date): Date {
  return new Date(date.toISOString());
}

/**
 * Get ISO string
 */
export function toISOString(date: Date): string {
  return date.toISOString();
}

/**
 * Get Unix timestamp (seconds)
 */
export function toUnixTimestamp(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

/**
 * Create date from Unix timestamp (seconds)
 */
export function fromUnixTimestamp(timestamp: number): Date {
  return new Date(timestamp * 1000);
}
