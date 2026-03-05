import { describe, it, expect } from 'vitest';
import {
  clamp,
  round,
  floor,
  ceil,
  truncateDecimals,
  randomInt,
  randomFloat,
  randomBool,
  randomPick,
  randomSample,
  lerp,
  inverseLerp,
  mapRange,
  percentage,
  fromPercentage,
  percentageChange,
  mean,
  median,
  mode,
  variance,
  standardDeviation,
  inRange,
  approximatelyEqual,
  isPowerOfTwo,
  isEven,
  isOdd,
  isWholeNumber,
  sign,
  gcd,
  lcm,
  factorial,
  fibonacci,
  degreesToRadians,
  radiansToDegrees,
  distance,
  manhattanDistance,
} from './math';

describe('Math Utilities', () => {
  describe('Clamping and Rounding', () => {
    describe('clamp', () => {
      it('returns value when within range', () => {
        expect(clamp(5, 0, 10)).toBe(5);
      });

      it('returns min when value is below range', () => {
        expect(clamp(-5, 0, 10)).toBe(0);
      });

      it('returns max when value is above range', () => {
        expect(clamp(15, 0, 10)).toBe(10);
      });

      it('handles equal min and max', () => {
        expect(clamp(5, 5, 5)).toBe(5);
      });
    });

    describe('round', () => {
      it('rounds to nearest integer by default', () => {
        expect(round(3.7)).toBe(4);
        expect(round(3.2)).toBe(3);
      });

      it('rounds to specified decimal places', () => {
        expect(round(3.14159, 2)).toBe(3.14);
        expect(round(3.14559, 2)).toBe(3.15);
      });

      it('handles negative numbers', () => {
        expect(round(-3.7)).toBe(-4);
        expect(round(-3.2)).toBe(-3);
      });
    });

    describe('floor', () => {
      it('floors to integer by default', () => {
        expect(floor(3.9)).toBe(3);
      });

      it('floors to specified decimal places', () => {
        expect(floor(3.149, 2)).toBe(3.14);
      });

      it('handles negative numbers', () => {
        expect(floor(-3.1)).toBe(-4);
      });
    });

    describe('ceil', () => {
      it('ceils to integer by default', () => {
        expect(ceil(3.1)).toBe(4);
      });

      it('ceils to specified decimal places', () => {
        expect(ceil(3.141, 2)).toBe(3.15);
      });

      it('handles negative numbers', () => {
        expect(ceil(-3.9)).toBe(-3);
      });
    });

    describe('truncateDecimals', () => {
      it('truncates to integer by default', () => {
        expect(truncateDecimals(3.9)).toBe(3);
        expect(truncateDecimals(-3.9)).toBe(-3);
      });

      it('truncates to specified decimal places', () => {
        expect(truncateDecimals(3.149, 2)).toBe(3.14);
      });
    });
  });

  describe('Random Numbers', () => {
    describe('randomInt', () => {
      it('generates integers within range', () => {
        for (let i = 0; i < 100; i++) {
          const result = randomInt(1, 10);
          expect(result).toBeGreaterThanOrEqual(1);
          expect(result).toBeLessThanOrEqual(10);
          expect(Number.isInteger(result)).toBe(true);
        }
      });

      it('handles same min and max', () => {
        expect(randomInt(5, 5)).toBe(5);
      });
    });

    describe('randomFloat', () => {
      it('generates floats within range', () => {
        for (let i = 0; i < 100; i++) {
          const result = randomFloat(0, 1);
          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThan(1);
        }
      });
    });

    describe('randomBool', () => {
      it('returns boolean', () => {
        const result = randomBool();
        expect(typeof result).toBe('boolean');
      });

      it('respects probability', () => {
        expect(randomBool(0)).toBe(false);
        expect(randomBool(1)).toBe(true);
      });
    });

    describe('randomPick', () => {
      it('picks element from array', () => {
        const arr = [1, 2, 3, 4, 5];
        for (let i = 0; i < 100; i++) {
          const result = randomPick(arr);
          expect(arr).toContain(result);
        }
      });

      it('returns undefined for empty array', () => {
        expect(randomPick([])).toBeUndefined();
      });
    });

    describe('randomSample', () => {
      it('picks multiple elements', () => {
        const arr = [1, 2, 3, 4, 5];
        const sample = randomSample(arr, 3);
        expect(sample.length).toBe(3);
        sample.forEach((item) => expect(arr).toContain(item));
      });

      it('returns all elements if count exceeds array length', () => {
        const arr = [1, 2, 3];
        const sample = randomSample(arr, 10);
        expect(sample.length).toBe(3);
      });

      it('returns empty array for empty input', () => {
        expect(randomSample([], 5)).toEqual([]);
      });
    });
  });

  describe('Interpolation', () => {
    describe('lerp', () => {
      it('interpolates between values', () => {
        expect(lerp(0, 100, 0)).toBe(0);
        expect(lerp(0, 100, 0.5)).toBe(50);
        expect(lerp(0, 100, 1)).toBe(100);
      });

      it('clamps t to [0, 1]', () => {
        expect(lerp(0, 100, -0.5)).toBe(0);
        expect(lerp(0, 100, 1.5)).toBe(100);
      });
    });

    describe('inverseLerp', () => {
      it('finds t for value between start and end', () => {
        expect(inverseLerp(0, 100, 50)).toBe(0.5);
        expect(inverseLerp(0, 100, 0)).toBe(0);
        expect(inverseLerp(0, 100, 100)).toBe(1);
      });

      it('returns 0 when start equals end', () => {
        expect(inverseLerp(5, 5, 5)).toBe(0);
      });

      it('clamps result to [0, 1]', () => {
        expect(inverseLerp(0, 100, -50)).toBe(0);
        expect(inverseLerp(0, 100, 150)).toBe(1);
      });
    });

    describe('mapRange', () => {
      it('maps value from one range to another', () => {
        expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
        expect(mapRange(0, 0, 10, 0, 100)).toBe(0);
        expect(mapRange(10, 0, 10, 0, 100)).toBe(100);
      });

      it('handles inverted output range', () => {
        expect(mapRange(0, 0, 10, 100, 0)).toBe(100);
        expect(mapRange(10, 0, 10, 100, 0)).toBe(0);
      });
    });
  });

  describe('Percentage Calculations', () => {
    describe('percentage', () => {
      it('calculates percentage', () => {
        expect(percentage(25, 100)).toBe(25);
        expect(percentage(1, 4)).toBe(25);
      });

      it('returns 0 when total is 0', () => {
        expect(percentage(5, 0)).toBe(0);
      });
    });

    describe('fromPercentage', () => {
      it('calculates value from percentage', () => {
        expect(fromPercentage(50, 200)).toBe(100);
        expect(fromPercentage(25, 100)).toBe(25);
      });
    });

    describe('percentageChange', () => {
      it('calculates percentage change', () => {
        expect(percentageChange(100, 150)).toBe(50);
        expect(percentageChange(100, 50)).toBe(-50);
      });

      it('handles zero old value', () => {
        expect(percentageChange(0, 100)).toBe(Infinity);
        expect(percentageChange(0, 0)).toBe(0);
      });

      it('handles negative values', () => {
        // Going from -100 to -50 is a 50% increase (moving toward 0)
        expect(percentageChange(-100, -50)).toBe(50);
        // Going from -100 to -150 is a -50% change (moving away from 0)
        expect(percentageChange(-100, -150)).toBe(-50);
      });
    });
  });

  describe('Statistical Functions', () => {
    describe('mean', () => {
      it('calculates average', () => {
        expect(mean([1, 2, 3, 4, 5])).toBe(3);
        expect(mean([10])).toBe(10);
      });

      it('returns 0 for empty array', () => {
        expect(mean([])).toBe(0);
      });
    });

    describe('median', () => {
      it('calculates median for odd length', () => {
        expect(median([1, 3, 5])).toBe(3);
        expect(median([5, 1, 3])).toBe(3);
      });

      it('calculates median for even length', () => {
        expect(median([1, 2, 3, 4])).toBe(2.5);
      });

      it('returns 0 for empty array', () => {
        expect(median([])).toBe(0);
      });
    });

    describe('mode', () => {
      it('finds most frequent value', () => {
        expect(mode([1, 2, 2, 3, 3, 3])).toBe(3);
        expect(mode([1, 1, 2, 2, 2])).toBe(2);
      });

      it('returns first value when all equal frequency', () => {
        expect(mode([1, 2, 3])).toBe(1);
      });

      it('returns undefined for empty array', () => {
        expect(mode([])).toBeUndefined();
      });
    });

    describe('variance', () => {
      it('calculates variance', () => {
        expect(variance([2, 4, 4, 4, 5, 5, 7, 9])).toBe(4);
      });

      it('returns 0 for empty array', () => {
        expect(variance([])).toBe(0);
      });

      it('returns 0 for single element', () => {
        expect(variance([5])).toBe(0);
      });
    });

    describe('standardDeviation', () => {
      it('calculates standard deviation', () => {
        expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
      });

      it('returns 0 for empty array', () => {
        expect(standardDeviation([])).toBe(0);
      });
    });
  });

  describe('Number Checks', () => {
    describe('inRange', () => {
      it('returns true when in range', () => {
        expect(inRange(5, 0, 10)).toBe(true);
        expect(inRange(0, 0, 10)).toBe(true);
        expect(inRange(10, 0, 10)).toBe(true);
      });

      it('returns false when out of range', () => {
        expect(inRange(-1, 0, 10)).toBe(false);
        expect(inRange(11, 0, 10)).toBe(false);
      });
    });

    describe('approximatelyEqual', () => {
      it('returns true for approximately equal values', () => {
        expect(approximatelyEqual(0.1 + 0.2, 0.3)).toBe(true);
        expect(approximatelyEqual(1.0000001, 1)).toBe(true);
      });

      it('returns false for different values', () => {
        expect(approximatelyEqual(1, 2)).toBe(false);
      });

      it('respects custom epsilon', () => {
        expect(approximatelyEqual(1, 1.5, 0.6)).toBe(true);
        expect(approximatelyEqual(1, 1.5, 0.4)).toBe(false);
      });
    });

    describe('isPowerOfTwo', () => {
      it('returns true for powers of two', () => {
        expect(isPowerOfTwo(1)).toBe(true);
        expect(isPowerOfTwo(2)).toBe(true);
        expect(isPowerOfTwo(4)).toBe(true);
        expect(isPowerOfTwo(1024)).toBe(true);
      });

      it('returns false for non-powers of two', () => {
        expect(isPowerOfTwo(0)).toBe(false);
        expect(isPowerOfTwo(3)).toBe(false);
        expect(isPowerOfTwo(-2)).toBe(false);
      });
    });

    describe('isEven', () => {
      it('returns true for even numbers', () => {
        expect(isEven(0)).toBe(true);
        expect(isEven(2)).toBe(true);
        expect(isEven(-4)).toBe(true);
      });

      it('returns false for odd numbers', () => {
        expect(isEven(1)).toBe(false);
        expect(isEven(-3)).toBe(false);
      });
    });

    describe('isOdd', () => {
      it('returns true for odd numbers', () => {
        expect(isOdd(1)).toBe(true);
        expect(isOdd(-3)).toBe(true);
      });

      it('returns false for even numbers', () => {
        expect(isOdd(0)).toBe(false);
        expect(isOdd(2)).toBe(false);
      });
    });

    describe('isWholeNumber', () => {
      it('returns true for integers', () => {
        expect(isWholeNumber(5)).toBe(true);
        expect(isWholeNumber(-3)).toBe(true);
        expect(isWholeNumber(0)).toBe(true);
      });

      it('returns false for non-integers', () => {
        expect(isWholeNumber(3.14)).toBe(false);
        expect(isWholeNumber(0.5)).toBe(false);
      });
    });
  });

  describe('Number Operations', () => {
    describe('sign', () => {
      it('returns 1 for positive numbers', () => {
        expect(sign(5)).toBe(1);
        expect(sign(0.1)).toBe(1);
      });

      it('returns -1 for negative numbers', () => {
        expect(sign(-5)).toBe(-1);
        expect(sign(-0.1)).toBe(-1);
      });

      it('returns 0 for zero', () => {
        expect(sign(0)).toBe(0);
      });
    });

    describe('gcd', () => {
      it('calculates greatest common divisor', () => {
        expect(gcd(12, 8)).toBe(4);
        expect(gcd(17, 13)).toBe(1);
        expect(gcd(100, 25)).toBe(25);
      });

      it('handles negative numbers', () => {
        expect(gcd(-12, 8)).toBe(4);
        expect(gcd(12, -8)).toBe(4);
      });
    });

    describe('lcm', () => {
      it('calculates least common multiple', () => {
        expect(lcm(4, 6)).toBe(12);
        expect(lcm(3, 5)).toBe(15);
        expect(lcm(12, 8)).toBe(24);
      });
    });

    describe('factorial', () => {
      it('calculates factorial', () => {
        expect(factorial(0)).toBe(1);
        expect(factorial(1)).toBe(1);
        expect(factorial(5)).toBe(120);
        expect(factorial(10)).toBe(3628800);
      });

      it('returns NaN for negative numbers', () => {
        expect(factorial(-1)).toBeNaN();
      });
    });

    describe('fibonacci', () => {
      it('calculates Fibonacci numbers', () => {
        expect(fibonacci(0)).toBe(0);
        expect(fibonacci(1)).toBe(1);
        expect(fibonacci(2)).toBe(1);
        expect(fibonacci(10)).toBe(55);
        expect(fibonacci(20)).toBe(6765);
      });

      it('returns NaN for negative numbers', () => {
        expect(fibonacci(-1)).toBeNaN();
      });
    });
  });

  describe('Conversion', () => {
    describe('degreesToRadians', () => {
      it('converts degrees to radians', () => {
        expect(degreesToRadians(0)).toBe(0);
        expect(degreesToRadians(180)).toBeCloseTo(Math.PI);
        expect(degreesToRadians(90)).toBeCloseTo(Math.PI / 2);
        expect(degreesToRadians(360)).toBeCloseTo(2 * Math.PI);
      });
    });

    describe('radiansToDegrees', () => {
      it('converts radians to degrees', () => {
        expect(radiansToDegrees(0)).toBe(0);
        expect(radiansToDegrees(Math.PI)).toBeCloseTo(180);
        expect(radiansToDegrees(Math.PI / 2)).toBeCloseTo(90);
        expect(radiansToDegrees(2 * Math.PI)).toBeCloseTo(360);
      });
    });
  });

  describe('Distance', () => {
    describe('distance', () => {
      it('calculates Euclidean distance', () => {
        expect(distance(0, 0, 3, 4)).toBe(5);
        expect(distance(0, 0, 0, 0)).toBe(0);
        expect(distance(1, 1, 4, 5)).toBe(5);
      });
    });

    describe('manhattanDistance', () => {
      it('calculates Manhattan distance', () => {
        expect(manhattanDistance(0, 0, 3, 4)).toBe(7);
        expect(manhattanDistance(0, 0, 0, 0)).toBe(0);
        expect(manhattanDistance(1, 1, 4, 5)).toBe(7);
      });
    });
  });
});
