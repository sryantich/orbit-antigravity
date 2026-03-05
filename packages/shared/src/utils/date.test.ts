import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  toDate,
  now,
  today,
  tomorrow,
  yesterday,
  addMilliseconds,
  addSeconds,
  addMinutes,
  addHours,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  subDays,
  subMonths,
  subYears,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isSameDay,
  isSameMonth,
  isSameYear,
  isBefore,
  isAfter,
  isBetween,
  isToday,
  isPast,
  isFuture,
  isLeapYear,
  isWeekend,
  isWeekday,
  diffInMilliseconds,
  diffInSeconds,
  diffInMinutes,
  diffInHours,
  diffInDays,
  diffInWeeks,
  diffInMonths,
  diffInYears,
  getDay,
  getDayOfWeek,
  getDayOfYear,
  getWeekOfYear,
  getMonth,
  getYear,
  getDaysInMonth,
  getDaysInYear,
  eachDayOfInterval,
  minDate,
  maxDate,
  clampDate,
  getTimezoneOffset,
  toISOString,
  toUnixTimestamp,
  fromUnixTimestamp,
} from './date';

describe('Date Utilities', () => {
  const fixedDate = new Date('2024-06-15T12:30:00.000Z');

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(fixedDate);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Date Creation', () => {
    it('toDate converts various inputs', () => {
      const date = new Date('2024-01-15');
      expect(toDate(date)).toBe(date);
      expect(toDate('2024-01-15').toISOString()).toContain('2024-01-15');
      expect(toDate(1705276800000).getTime()).toBe(1705276800000);
    });

    it('now returns current date', () => {
      expect(now().getTime()).toBe(fixedDate.getTime());
    });

    it('today returns start of today', () => {
      const t = today();
      expect(t.getHours()).toBe(0);
      expect(t.getMinutes()).toBe(0);
    });

    it('tomorrow returns next day', () => {
      const t = tomorrow();
      expect(t.getDate()).toBe(16);
    });

    it('yesterday returns previous day', () => {
      const y = yesterday();
      expect(y.getDate()).toBe(14);
    });
  });

  describe('Date Arithmetic', () => {
    it('adds milliseconds', () => {
      const result = addMilliseconds(fixedDate, 1000);
      expect(result.getTime() - fixedDate.getTime()).toBe(1000);
    });

    it('adds seconds', () => {
      const result = addSeconds(fixedDate, 30);
      expect(result.getSeconds()).toBe(30);
    });

    it('adds minutes', () => {
      const result = addMinutes(fixedDate, 15);
      expect(result.getMinutes()).toBe(45);
    });

    it('adds hours', () => {
      const result = addHours(fixedDate, 2);
      expect(result.getUTCHours()).toBe(14);
    });

    it('adds days', () => {
      const result = addDays(fixedDate, 5);
      expect(result.getDate()).toBe(20);
    });

    it('adds weeks', () => {
      const result = addWeeks(fixedDate, 2);
      expect(result.getDate()).toBe(29);
    });

    it('adds months', () => {
      const result = addMonths(fixedDate, 2);
      expect(result.getMonth()).toBe(7); // August
    });

    it('adds years', () => {
      const result = addYears(fixedDate, 1);
      expect(result.getFullYear()).toBe(2025);
    });

    it('subtracts days', () => {
      const result = subDays(fixedDate, 5);
      expect(result.getDate()).toBe(10);
    });

    it('subtracts months', () => {
      const result = subMonths(fixedDate, 2);
      expect(result.getMonth()).toBe(3); // April
    });

    it('subtracts years', () => {
      const result = subYears(fixedDate, 1);
      expect(result.getFullYear()).toBe(2023);
    });
  });

  describe('Date Parts', () => {
    it('startOfDay sets to midnight', () => {
      const result = startOfDay(fixedDate);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
    });

    it('endOfDay sets to end of day', () => {
      const result = endOfDay(fixedDate);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
    });

    it('startOfWeek returns Sunday', () => {
      const result = startOfWeek(fixedDate);
      expect(result.getDay()).toBe(0); // Sunday
    });

    it('endOfWeek returns Saturday', () => {
      const result = endOfWeek(fixedDate);
      expect(result.getDay()).toBe(6); // Saturday
    });

    it('startOfMonth returns first day', () => {
      const result = startOfMonth(fixedDate);
      expect(result.getDate()).toBe(1);
    });

    it('endOfMonth returns last day', () => {
      const result = endOfMonth(fixedDate);
      expect(result.getDate()).toBe(30); // June has 30 days
    });

    it('startOfYear returns Jan 1', () => {
      const result = startOfYear(fixedDate);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(1);
    });

    it('endOfYear returns Dec 31', () => {
      const result = endOfYear(fixedDate);
      expect(result.getMonth()).toBe(11);
      expect(result.getDate()).toBe(31);
    });
  });

  describe('Date Comparison', () => {
    it('isSameDay compares days', () => {
      const same = new Date('2024-06-15T18:00:00.000Z');
      const different = new Date('2024-06-16T12:00:00.000Z');
      expect(isSameDay(fixedDate, same)).toBe(true);
      expect(isSameDay(fixedDate, different)).toBe(false);
    });

    it('isSameMonth compares months', () => {
      const same = new Date('2024-06-01T12:00:00.000Z');
      const different = new Date('2024-07-15T12:00:00.000Z');
      expect(isSameMonth(fixedDate, same)).toBe(true);
      expect(isSameMonth(fixedDate, different)).toBe(false);
    });

    it('isSameYear compares years', () => {
      const same = new Date('2024-01-01T12:00:00.000Z');
      const different = new Date('2023-06-15T12:00:00.000Z');
      expect(isSameYear(fixedDate, same)).toBe(true);
      expect(isSameYear(fixedDate, different)).toBe(false);
    });

    it('isBefore checks order', () => {
      const earlier = new Date('2024-06-14');
      const later = new Date('2024-06-16');
      expect(isBefore(earlier, fixedDate)).toBe(true);
      expect(isBefore(later, fixedDate)).toBe(false);
    });

    it('isAfter checks order', () => {
      const later = new Date('2024-06-16');
      expect(isAfter(later, fixedDate)).toBe(true);
    });

    it('isBetween checks range', () => {
      const start = new Date('2024-06-01');
      const end = new Date('2024-06-30');
      expect(isBetween(fixedDate, start, end)).toBe(true);
    });

    it('isToday checks current day', () => {
      expect(isToday(fixedDate)).toBe(true);
      expect(isToday(new Date('2024-06-14'))).toBe(false);
    });

    it('isPast and isFuture check relative to now', () => {
      const past = new Date('2024-06-14');
      const future = new Date('2024-06-16');
      expect(isPast(past)).toBe(true);
      expect(isFuture(future)).toBe(true);
    });

    it('isLeapYear checks leap years', () => {
      expect(isLeapYear(2024)).toBe(true);
      expect(isLeapYear(2023)).toBe(false);
      expect(isLeapYear(2000)).toBe(true);
      expect(isLeapYear(1900)).toBe(false);
    });

    it('isWeekend and isWeekday check day type', () => {
      const saturday = new Date('2024-06-15T12:00:00.000Z'); // Saturday
      const monday = new Date('2024-06-17T12:00:00.000Z'); // Monday
      expect(isWeekend(saturday)).toBe(true);
      expect(isWeekday(monday)).toBe(true);
    });
  });

  describe('Date Differences', () => {
    it('diffInMilliseconds calculates ms difference', () => {
      const other = addSeconds(fixedDate, 5);
      expect(diffInMilliseconds(fixedDate, other)).toBe(5000);
    });

    it('diffInSeconds calculates seconds', () => {
      const other = addMinutes(fixedDate, 2);
      expect(diffInSeconds(fixedDate, other)).toBe(120);
    });

    it('diffInMinutes calculates minutes', () => {
      const other = addHours(fixedDate, 2);
      expect(diffInMinutes(fixedDate, other)).toBe(120);
    });

    it('diffInHours calculates hours', () => {
      const other = addDays(fixedDate, 1);
      expect(diffInHours(fixedDate, other)).toBe(24);
    });

    it('diffInDays calculates days', () => {
      const other = addDays(fixedDate, 10);
      expect(diffInDays(fixedDate, other)).toBe(10);
    });

    it('diffInWeeks calculates weeks', () => {
      const other = addWeeks(fixedDate, 3);
      expect(diffInWeeks(fixedDate, other)).toBe(3);
    });

    it('diffInMonths calculates months', () => {
      const jan = new Date('2024-01-15');
      const jun = new Date('2024-06-15');
      expect(diffInMonths(jan, jun)).toBe(5);
    });

    it('diffInYears calculates years', () => {
      const y2020 = new Date('2020-06-15');
      expect(diffInYears(fixedDate, y2020)).toBe(4);
    });
  });

  describe('Date Getters', () => {
    it('getDay returns day of month', () => {
      expect(getDay(fixedDate)).toBe(15);
    });

    it('getDayOfWeek returns weekday', () => {
      expect(getDayOfWeek(fixedDate)).toBe(6); // Saturday
    });

    it('getDayOfYear returns day number', () => {
      // June 15 is the 167th day of 2024 (leap year: Jan 31 + Feb 29 + Mar 31 + Apr 30 + May 31 + 15 = 167)
      expect(getDayOfYear(fixedDate)).toBe(167);
    });

    it('getWeekOfYear returns week number', () => {
      expect(getWeekOfYear(fixedDate)).toBeGreaterThan(0);
    });

    it('getMonth returns month', () => {
      expect(getMonth(fixedDate)).toBe(5); // June (0-indexed)
    });

    it('getYear returns year', () => {
      expect(getYear(fixedDate)).toBe(2024);
    });

    it('getDaysInMonth returns correct count', () => {
      expect(getDaysInMonth(fixedDate)).toBe(30); // June
      expect(getDaysInMonth(new Date('2024-02-15'))).toBe(29); // Leap Feb
    });

    it('getDaysInYear returns correct count', () => {
      expect(getDaysInYear(2024)).toBe(366);
      expect(getDaysInYear(2023)).toBe(365);
    });
  });

  describe('Date Ranges', () => {
    it('eachDayOfInterval returns array of days', () => {
      const start = new Date('2024-06-10');
      const end = new Date('2024-06-13');
      const days = eachDayOfInterval(start, end);
      expect(days).toHaveLength(4);
    });

    it('minDate returns earliest date', () => {
      const dates = [
        new Date('2024-06-15T12:00:00.000Z'),
        new Date('2024-06-10T12:00:00.000Z'),
        new Date('2024-06-20T12:00:00.000Z'),
      ];
      const min = minDate(dates);
      expect(min?.getUTCDate()).toBe(10);
    });

    it('maxDate returns latest date', () => {
      const dates = [
        new Date('2024-06-15T12:00:00.000Z'),
        new Date('2024-06-10T12:00:00.000Z'),
        new Date('2024-06-20T12:00:00.000Z'),
      ];
      const max = maxDate(dates);
      expect(max?.getUTCDate()).toBe(20);
    });

    it('clampDate constrains to range', () => {
      const min = new Date('2024-06-01');
      const max = new Date('2024-06-30');
      const early = new Date('2024-05-15');
      const late = new Date('2024-07-15');

      expect(clampDate(early, min, max)).toBe(min);
      expect(clampDate(late, min, max)).toBe(max);
      expect(clampDate(fixedDate, min, max)).toBe(fixedDate);
    });
  });

  describe('Timezone and Conversion', () => {
    it('getTimezoneOffset returns offset', () => {
      const offset = getTimezoneOffset(fixedDate);
      expect(typeof offset).toBe('number');
    });

    it('toISOString returns ISO format', () => {
      expect(toISOString(fixedDate)).toBe('2024-06-15T12:30:00.000Z');
    });

    it('toUnixTimestamp and fromUnixTimestamp convert correctly', () => {
      const timestamp = toUnixTimestamp(fixedDate);
      const restored = fromUnixTimestamp(timestamp);
      expect(Math.floor(restored.getTime() / 1000)).toBe(timestamp);
    });
  });
});
