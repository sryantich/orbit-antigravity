import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  Cache,
  createCache,
  memoize,
  memoizeAsync,
  memoizeMulti,
  LRUCache,
  createLRUCache,
  TTLMap,
  createTTLMap,
} from './cache';

describe('Cache Utilities', () => {
  describe('Cache', () => {
    it('creates empty cache', () => {
      const cache = new Cache<string, number>();
      expect(cache.size).toBe(0);
    });

    it('sets and gets values', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);
      cache.set('b', 2);

      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBe(2);
    });

    it('returns undefined for missing keys', () => {
      const cache = new Cache<string, number>();
      expect(cache.get('missing')).toBeUndefined();
    });

    it('has checks key existence', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);

      expect(cache.has('a')).toBe(true);
      expect(cache.has('b')).toBe(false);
    });

    it('deletes keys', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);

      expect(cache.delete('a')).toBe(true);
      expect(cache.has('a')).toBe(false);
      expect(cache.delete('b')).toBe(false);
    });

    it('clears all entries', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);
      cache.set('b', 2);
      cache.clear();

      expect(cache.size).toBe(0);
    });

    it('respects maxSize', () => {
      const cache = new Cache<string, number>({ maxSize: 2 });
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);

      expect(cache.size).toBe(2);
      // One of the old entries should be evicted
      expect([cache.has('a'), cache.has('b'), cache.has('c')].filter(Boolean).length).toBe(2);
    });

    it('respects TTL', () => {
      vi.useFakeTimers();

      const cache = new Cache<string, number>({ ttl: 100 });
      cache.set('a', 1);

      expect(cache.get('a')).toBe(1);

      vi.advanceTimersByTime(150);

      expect(cache.get('a')).toBeUndefined();
      expect(cache.has('a')).toBe(false);

      vi.useRealTimers();
    });

    it('tracks cache statistics', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);

      cache.get('a'); // hit
      cache.get('a'); // hit
      cache.get('b'); // miss

      const stats = cache.getStats();
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBeCloseTo(2 / 3);
    });

    it('getOrSet returns existing value', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);

      const factory = vi.fn(() => 999);
      const result = cache.getOrSet('a', factory);

      expect(result).toBe(1);
      expect(factory).not.toHaveBeenCalled();
    });

    it('getOrSet creates new value', () => {
      const cache = new Cache<string, number>();

      const factory = vi.fn(() => 42);
      const result = cache.getOrSet('a', factory);

      expect(result).toBe(42);
      expect(factory).toHaveBeenCalledTimes(1);
      expect(cache.get('a')).toBe(42);
    });

    it('getOrSetAsync returns existing value', async () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);

      const factory = vi.fn(async () => 999);
      const result = await cache.getOrSetAsync('a', factory);

      expect(result).toBe(1);
      expect(factory).not.toHaveBeenCalled();
    });

    it('getOrSetAsync creates new value', async () => {
      const cache = new Cache<string, number>();

      const factory = vi.fn(async () => 42);
      const result = await cache.getOrSetAsync('a', factory);

      expect(result).toBe(42);
      expect(factory).toHaveBeenCalledTimes(1);
    });

    it('keys returns all keys', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);
      cache.set('b', 2);

      expect(cache.keys()).toContain('a');
      expect(cache.keys()).toContain('b');
    });

    it('values returns all non-expired values', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);
      cache.set('b', 2);

      expect(cache.values()).toContain(1);
      expect(cache.values()).toContain(2);
    });

    it('entries returns all non-expired entries', () => {
      const cache = new Cache<string, number>();
      cache.set('a', 1);
      cache.set('b', 2);

      const entries = cache.entries();
      expect(entries).toContainEqual(['a', 1]);
      expect(entries).toContainEqual(['b', 2]);
    });

    it('prune removes expired entries', () => {
      vi.useFakeTimers();

      const cache = new Cache<string, number>({ ttl: 100 });
      cache.set('a', 1);
      cache.set('b', 2);

      vi.advanceTimersByTime(50);
      cache.set('c', 3);

      vi.advanceTimersByTime(60);

      const pruned = cache.prune();
      expect(pruned).toBe(2);
      expect(cache.has('a')).toBe(false);
      expect(cache.has('b')).toBe(false);
      expect(cache.has('c')).toBe(true);

      vi.useRealTimers();
    });
  });

  describe('createCache', () => {
    it('creates a cache instance', () => {
      const cache = createCache<string, number>();
      expect(cache).toBeInstanceOf(Cache);
    });
  });

  describe('memoize', () => {
    it('caches function results', () => {
      const fn = vi.fn((n: number) => n * 2);
      const memoized = memoize(fn);

      expect(memoized(5)).toBe(10);
      expect(memoized(5)).toBe(10);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('caches different arguments separately', () => {
      const fn = vi.fn((n: number) => n * 2);
      const memoized = memoize(fn);

      expect(memoized(5)).toBe(10);
      expect(memoized(10)).toBe(20);
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('uses custom key function', () => {
      const fn = vi.fn((obj: { id: number }) => obj.id * 2);
      const memoized = memoize(fn, { keyFn: (obj) => String(obj.id) });

      expect(memoized({ id: 5 })).toBe(10);
      expect(memoized({ id: 5 })).toBe(10);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('respects TTL', () => {
      vi.useFakeTimers();

      const fn = vi.fn((n: number) => n * 2);
      const memoized = memoize(fn, { ttl: 100 });

      expect(memoized(5)).toBe(10);
      expect(fn).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(150);

      expect(memoized(5)).toBe(10);
      expect(fn).toHaveBeenCalledTimes(2);

      vi.useRealTimers();
    });
  });

  describe('memoizeAsync', () => {
    it('caches async function results', async () => {
      const fn = vi.fn(async (n: number) => n * 2);
      const memoized = memoizeAsync(fn);

      expect(await memoized(5)).toBe(10);
      expect(await memoized(5)).toBe(10);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('deduplicates concurrent requests', async () => {
      const fn = vi.fn(
        (n: number) =>
          new Promise<number>((resolve) => {
            setTimeout(() => resolve(n * 2), 10);
          })
      );

      const memoized = memoizeAsync(fn);

      const [a, b, c] = await Promise.all([memoized(5), memoized(5), memoized(5)]);

      expect(a).toBe(10);
      expect(b).toBe(10);
      expect(c).toBe(10);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('does not cache errors', async () => {
      let callCount = 0;
      const fn = vi.fn(async (n: number) => {
        callCount++;
        if (callCount === 1) throw new Error('fail');
        return n * 2;
      });

      const memoized = memoizeAsync(fn);

      await expect(memoized(5)).rejects.toThrow('fail');
      expect(await memoized(5)).toBe(10);
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('memoizeMulti', () => {
    it('caches multi-argument function results', () => {
      const fn = vi.fn((a: number, b: number) => a + b);
      const memoized = memoizeMulti(fn);

      expect(memoized(1, 2)).toBe(3);
      expect(memoized(1, 2)).toBe(3);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('caches different arguments separately', () => {
      const fn = vi.fn((a: number, b: number) => a + b);
      const memoized = memoizeMulti(fn);

      expect(memoized(1, 2)).toBe(3);
      expect(memoized(2, 3)).toBe(5);
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('uses custom key function', () => {
      const fn = vi.fn((a: number, b: number) => a + b);
      const memoized = memoizeMulti(fn, { keyFn: (a, b) => `${a}-${b}` });

      expect(memoized(1, 2)).toBe(3);
      expect(memoized(1, 2)).toBe(3);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('LRUCache', () => {
    it('creates cache with max size', () => {
      const cache = new LRUCache<string, number>(3);
      expect(cache.size).toBe(0);
    });

    it('sets and gets values', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);

      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBe(2);
    });

    it('evicts least recently used when full', () => {
      const cache = new LRUCache<string, number>(2);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);

      expect(cache.has('a')).toBe(false);
      expect(cache.has('b')).toBe(true);
      expect(cache.has('c')).toBe(true);
    });

    it('moves accessed items to most recently used', () => {
      const cache = new LRUCache<string, number>(2);
      cache.set('a', 1);
      cache.set('b', 2);

      cache.get('a'); // Access 'a', making it most recent

      cache.set('c', 3); // Should evict 'b', not 'a'

      expect(cache.has('a')).toBe(true);
      expect(cache.has('b')).toBe(false);
      expect(cache.has('c')).toBe(true);
    });

    it('has checks existence', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);

      expect(cache.has('a')).toBe(true);
      expect(cache.has('b')).toBe(false);
    });

    it('deletes keys', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);

      expect(cache.delete('a')).toBe(true);
      expect(cache.has('a')).toBe(false);
    });

    it('clears all entries', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.clear();

      expect(cache.size).toBe(0);
    });

    it('keys returns in access order', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);
      cache.get('a'); // Move 'a' to most recent

      const keys = cache.keys();
      expect(keys[0]).toBe('b'); // Oldest
      expect(keys[2]).toBe('a'); // Most recent
    });

    it('values returns in access order', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);
      cache.get('a'); // Move 'a' to most recent

      const values = cache.values();
      expect(values[0]).toBe(2); // Oldest
      expect(values[2]).toBe(1); // Most recent
    });
  });

  describe('createLRUCache', () => {
    it('creates an LRU cache instance', () => {
      const cache = createLRUCache<string, number>(10);
      expect(cache).toBeInstanceOf(LRUCache);
    });
  });

  describe('TTLMap', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('creates map with default TTL', () => {
      const map = new TTLMap<string, number>(1000);
      expect(map.size).toBe(0);
    });

    it('sets and gets values', () => {
      const map = new TTLMap<string, number>(1000);
      map.set('a', 1);
      map.set('b', 2);

      expect(map.get('a')).toBe(1);
      expect(map.get('b')).toBe(2);
    });

    it('expires values after TTL', () => {
      const map = new TTLMap<string, number>(100);
      map.set('a', 1);

      expect(map.get('a')).toBe(1);

      vi.advanceTimersByTime(150);

      expect(map.get('a')).toBeUndefined();
    });

    it('supports custom TTL per entry', () => {
      const map = new TTLMap<string, number>(1000);
      map.set('a', 1, 100);
      map.set('b', 2, 200);

      vi.advanceTimersByTime(150);

      expect(map.get('a')).toBeUndefined();
      expect(map.get('b')).toBe(2);
    });

    it('has checks existence and expiry', () => {
      const map = new TTLMap<string, number>(100);
      map.set('a', 1);

      expect(map.has('a')).toBe(true);

      vi.advanceTimersByTime(150);

      expect(map.has('a')).toBe(false);
    });

    it('deletes keys', () => {
      const map = new TTLMap<string, number>(1000);
      map.set('a', 1);

      expect(map.delete('a')).toBe(true);
      expect(map.has('a')).toBe(false);
    });

    it('clears all entries', () => {
      const map = new TTLMap<string, number>(1000);
      map.set('a', 1);
      map.set('b', 2);
      map.clear();

      expect(map.size).toBe(0);
    });

    it('prune removes expired entries', () => {
      const map = new TTLMap<string, number>(100);
      map.set('a', 1);
      map.set('b', 2);

      vi.advanceTimersByTime(50);
      map.set('c', 3);

      vi.advanceTimersByTime(60);

      const pruned = map.prune();
      expect(pruned).toBe(2);
      expect(map.has('c')).toBe(true);
    });

    it('getTTL returns remaining time', () => {
      const map = new TTLMap<string, number>(1000);
      map.set('a', 1);

      vi.advanceTimersByTime(300);

      const ttl = map.getTTL('a');
      expect(ttl).toBe(700);
    });

    it('getTTL returns undefined for expired', () => {
      const map = new TTLMap<string, number>(100);
      map.set('a', 1);

      vi.advanceTimersByTime(150);

      expect(map.getTTL('a')).toBeUndefined();
    });

    it('refresh extends TTL', () => {
      const map = new TTLMap<string, number>(100);
      map.set('a', 1);

      vi.advanceTimersByTime(80);
      map.refresh('a');

      vi.advanceTimersByTime(80);

      expect(map.has('a')).toBe(true);
    });

    it('refresh returns false for missing key', () => {
      const map = new TTLMap<string, number>(100);
      expect(map.refresh('missing')).toBe(false);
    });
  });

  describe('createTTLMap', () => {
    it('creates a TTL map instance', () => {
      const map = createTTLMap<string, number>(1000);
      expect(map).toBeInstanceOf(TTLMap);
    });
  });
});
