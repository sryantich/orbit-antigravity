/**
 * Caching utilities for memoization and simple caching
 */

// ============================================
// Types
// ============================================

export interface CacheOptions {
  maxSize?: number;
  ttl?: number;
}

export interface CacheEntry<T> {
  value: T;
  timestamp: number;
  accessCount: number;
}

export interface CacheStats {
  size: number;
  hits: number;
  misses: number;
  hitRate: number;
}

// ============================================
// Simple Cache
// ============================================

/**
 * Simple in-memory cache with TTL and max size
 */
export class Cache<K, V> {
  private cache = new Map<K, CacheEntry<V>>();
  private maxSize: number;
  private ttl: number;
  private hits = 0;
  private misses = 0;

  constructor(options: CacheOptions = {}) {
    this.maxSize = options.maxSize ?? Infinity;
    this.ttl = options.ttl ?? Infinity;
  }

  /**
   * Get a value from the cache
   */
  get(key: K): V | undefined {
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return undefined;
    }

    if (this.isExpired(entry)) {
      this.cache.delete(key);
      this.misses++;
      return undefined;
    }

    entry.accessCount++;
    this.hits++;
    return entry.value;
  }

  /**
   * Set a value in the cache
   */
  set(key: K, value: V): void {
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      this.evict();
    }

    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      accessCount: 1,
    });
  }

  /**
   * Check if a key exists and is not expired
   */
  has(key: K): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (this.isExpired(entry)) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete a key from the cache
   */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all entries
   */
  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? this.hits / total : 0,
    };
  }

  /**
   * Get or set with factory function
   */
  getOrSet(key: K, factory: () => V): V {
    const existing = this.get(key);
    if (existing !== undefined) {
      return existing;
    }

    const value = factory();
    this.set(key, value);
    return value;
  }

  /**
   * Get or set with async factory function
   */
  async getOrSetAsync(key: K, factory: () => Promise<V>): Promise<V> {
    const existing = this.get(key);
    if (existing !== undefined) {
      return existing;
    }

    const value = await factory();
    this.set(key, value);
    return value;
  }

  /**
   * Get all keys
   */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get all values
   */
  values(): V[] {
    return Array.from(this.cache.values())
      .filter((entry) => !this.isExpired(entry))
      .map((entry) => entry.value);
  }

  /**
   * Get all entries
   */
  entries(): [K, V][] {
    return Array.from(this.cache.entries())
      .filter(([_, entry]) => !this.isExpired(entry))
      .map(([key, entry]) => [key, entry.value]);
  }

  /**
   * Remove expired entries
   */
  prune(): number {
    let pruned = 0;
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        this.cache.delete(key);
        pruned++;
      }
    }
    return pruned;
  }

  private isExpired(entry: CacheEntry<V>): boolean {
    if (this.ttl === Infinity) return false;
    return Date.now() - entry.timestamp > this.ttl;
  }

  private evict(): void {
    // LRU: remove least recently accessed entry
    let oldestKey: K | undefined;
    let oldestAccess = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.accessCount < oldestAccess) {
        oldestAccess = entry.accessCount;
        oldestKey = key;
      }
    }

    if (oldestKey !== undefined) {
      this.cache.delete(oldestKey);
    }
  }
}

/**
 * Create a new cache
 */
export function createCache<K, V>(options?: CacheOptions): Cache<K, V> {
  return new Cache<K, V>(options);
}

// ============================================
// Memoization
// ============================================

/**
 * Memoize a single-argument function
 */
export function memoize<T, R>(
  fn: (arg: T) => R,
  options?: CacheOptions & { keyFn?: (arg: T) => string }
): (arg: T) => R {
  const cache = new Cache<string, R>(options);
  const keyFn = options?.keyFn ?? ((arg: T) => String(arg));

  return (arg: T): R => {
    const key = keyFn(arg);
    return cache.getOrSet(key, () => fn(arg));
  };
}

/**
 * Memoize an async single-argument function
 */
export function memoizeAsync<T, R>(
  fn: (arg: T) => Promise<R>,
  options?: CacheOptions & { keyFn?: (arg: T) => string }
): (arg: T) => Promise<R> {
  const cache = new Cache<string, R>(options);
  const pending = new Map<string, Promise<R>>();
  const keyFn = options?.keyFn ?? ((arg: T) => String(arg));

  return async (arg: T): Promise<R> => {
    const key = keyFn(arg);

    // Check cache first
    const cached = cache.get(key);
    if (cached !== undefined) {
      return cached;
    }

    // Check if there's a pending request
    const pendingRequest = pending.get(key);
    if (pendingRequest) {
      return pendingRequest;
    }

    // Make the request
    const promise = fn(arg)
      .then((result) => {
        cache.set(key, result);
        pending.delete(key);
        return result;
      })
      .catch((error) => {
        pending.delete(key);
        throw error;
      });

    pending.set(key, promise);
    return promise;
  };
}

/**
 * Memoize a multi-argument function
 */
export function memoizeMulti<Args extends unknown[], R>(
  fn: (...args: Args) => R,
  options?: CacheOptions & { keyFn?: (...args: Args) => string }
): (...args: Args) => R {
  const cache = new Cache<string, R>(options);
  const keyFn = options?.keyFn ?? ((...args: Args) => JSON.stringify(args));

  return (...args: Args): R => {
    const key = keyFn(...args);
    return cache.getOrSet(key, () => fn(...args));
  };
}

// ============================================
// LRU Cache
// ============================================

/**
 * LRU Cache that maintains access order
 */
export class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private maxSize: number;

  constructor(maxSize: number) {
    this.maxSize = maxSize;
  }

  /**
   * Get a value, moving it to most recently used
   */
  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value === undefined) {
      return undefined;
    }

    // Move to end (most recently used)
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /**
   * Set a value
   */
  set(key: K, value: V): void {
    // Delete first to ensure it goes to end
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    this.cache.set(key, value);

    // Evict oldest if over size
    if (this.cache.size > this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
  }

  /**
   * Check if key exists
   */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /**
   * Delete a key
   */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get size
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * Get all keys in access order (oldest first)
   */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get all values in access order (oldest first)
   */
  values(): V[] {
    return Array.from(this.cache.values());
  }
}

/**
 * Create a new LRU cache
 */
export function createLRUCache<K, V>(maxSize: number): LRUCache<K, V> {
  return new LRUCache<K, V>(maxSize);
}

// ============================================
// TTL Map
// ============================================

/**
 * Map with automatic TTL expiration
 */
export class TTLMap<K, V> {
  private map = new Map<K, { value: V; expiresAt: number }>();
  private defaultTTL: number;

  constructor(defaultTTL: number) {
    this.defaultTTL = defaultTTL;
  }

  /**
   * Set a value with optional custom TTL
   */
  set(key: K, value: V, ttl?: number): void {
    const expiresAt = Date.now() + (ttl ?? this.defaultTTL);
    this.map.set(key, { value, expiresAt });
  }

  /**
   * Get a value if not expired
   */
  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return undefined;
    }

    return entry.value;
  }

  /**
   * Check if key exists and not expired
   */
  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  /**
   * Delete a key
   */
  delete(key: K): boolean {
    return this.map.delete(key);
  }

  /**
   * Clear all entries
   */
  clear(): void {
    this.map.clear();
  }

  /**
   * Get size (including expired)
   */
  get size(): number {
    return this.map.size;
  }

  /**
   * Remove expired entries
   */
  prune(): number {
    let pruned = 0;
    const now = Date.now();

    for (const [key, entry] of this.map.entries()) {
      if (now > entry.expiresAt) {
        this.map.delete(key);
        pruned++;
      }
    }

    return pruned;
  }

  /**
   * Get remaining TTL for a key
   */
  getTTL(key: K): number | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;

    const remaining = entry.expiresAt - Date.now();
    return remaining > 0 ? remaining : undefined;
  }

  /**
   * Refresh TTL for a key
   */
  refresh(key: K, ttl?: number): boolean {
    const entry = this.map.get(key);
    if (!entry) return false;

    entry.expiresAt = Date.now() + (ttl ?? this.defaultTTL);
    return true;
  }
}

/**
 * Create a new TTL map
 */
export function createTTLMap<K, V>(defaultTTL: number): TTLMap<K, V> {
  return new TTLMap<K, V>(defaultTTL);
}
