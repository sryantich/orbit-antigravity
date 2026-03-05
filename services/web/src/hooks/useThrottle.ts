import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Throttles a value, returning the value at most once per delay interval.
 */
export function useThrottle<T>(value: T, delay: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastUpdated = useRef<number>(Date.now());

  useEffect(() => {
    const now = Date.now();
    const timeSinceLastUpdate = now - lastUpdated.current;

    if (timeSinceLastUpdate >= delay) {
      lastUpdated.current = now;
      setThrottledValue(value);
    } else {
      const timeout = setTimeout(() => {
        lastUpdated.current = Date.now();
        setThrottledValue(value);
      }, delay - timeSinceLastUpdate);

      return () => clearTimeout(timeout);
    }
  }, [value, delay]);

  return throttledValue;
}

/**
 * Returns a throttled version of the callback function that will only
 * execute at most once per delay interval.
 */
export function useThrottledCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const lastCalled = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef(callback);
  const pendingArgs = useRef<Parameters<T> | null>(null);

  // Keep callback ref current
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      const timeSinceLastCall = now - lastCalled.current;

      if (timeSinceLastCall >= delay) {
        lastCalled.current = now;
        callbackRef.current(...args);
      } else {
        // Store the latest args and schedule execution
        pendingArgs.current = args;

        if (!timeoutRef.current) {
          timeoutRef.current = setTimeout(() => {
            lastCalled.current = Date.now();
            if (pendingArgs.current) {
              callbackRef.current(...pendingArgs.current);
              pendingArgs.current = null;
            }
            timeoutRef.current = null;
          }, delay - timeSinceLastCall);
        }
      }
    },
    [delay]
  );
}
