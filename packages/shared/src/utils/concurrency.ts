/**
 * Concurrency control utilities (Semaphore, Mutex, etc.)
 */

// ============================================
// Types
// ============================================

export interface SemaphoreOptions {
  /** Maximum concurrent permits */
  permits: number;
  /** Optional timeout for acquiring permits (ms) */
  timeout?: number;
  /** Enable fair queueing (FIFO) */
  fair?: boolean;
}

export interface SemaphoreStats {
  permits: number;
  available: number;
  waiting: number;
}

export interface MutexOptions {
  /** Optional timeout for acquiring lock (ms) */
  timeout?: number;
}

// ============================================
// Errors
// ============================================

export class TimeoutError extends Error {
  constructor(message: string = 'Operation timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export class SemaphoreAcquireError extends Error {
  constructor(message: string = 'Failed to acquire semaphore permit') {
    super(message);
    this.name = 'SemaphoreAcquireError';
  }
}

// ============================================
// Semaphore
// ============================================

interface QueuedAcquire {
  resolve: () => void;
  reject: (error: Error) => void;
  permits: number;
  timeoutId?: ReturnType<typeof setTimeout>;
}

/**
 * Counting semaphore for limiting concurrent operations
 */
export class Semaphore {
  private available: number;
  private readonly maxPermits: number;
  private readonly timeout?: number;
  private readonly fair: boolean;
  private readonly queue: QueuedAcquire[] = [];

  constructor(options: SemaphoreOptions | number) {
    if (typeof options === 'number') {
      this.maxPermits = options;
      this.available = options;
      this.fair = true;
    } else {
      this.maxPermits = options.permits;
      this.available = options.permits;
      this.timeout = options.timeout;
      this.fair = options.fair ?? true;
    }
  }

  /**
   * Acquire permit(s) from the semaphore
   */
  async acquire(permits: number = 1): Promise<void> {
    if (permits <= 0) {
      throw new SemaphoreAcquireError('Permits must be positive');
    }

    if (permits > this.maxPermits) {
      throw new SemaphoreAcquireError(
        `Cannot acquire ${permits} permits (max: ${this.maxPermits})`
      );
    }

    // Fast path: permits available and no queue
    if (this.available >= permits && this.queue.length === 0) {
      this.available -= permits;
      return;
    }

    // Slow path: wait in queue
    return new Promise<void>((resolve, reject) => {
      const queued: QueuedAcquire = { resolve, reject, permits };

      if (this.timeout) {
        queued.timeoutId = setTimeout(() => {
          const index = this.queue.indexOf(queued);
          if (index !== -1) {
            this.queue.splice(index, 1);
          }
          reject(new TimeoutError(`Semaphore acquire timed out after ${this.timeout}ms`));
        }, this.timeout);
      }

      this.queue.push(queued);
      this.tryProcessQueue();
    });
  }

  /**
   * Try to acquire permit(s) without waiting
   */
  tryAcquire(permits: number = 1): boolean {
    if (permits <= 0 || permits > this.maxPermits) {
      return false;
    }

    if (this.available >= permits && this.queue.length === 0) {
      this.available -= permits;
      return true;
    }

    return false;
  }

  /**
   * Release permit(s) back to the semaphore
   */
  release(permits: number = 1): void {
    if (permits <= 0) {
      return;
    }

    this.available = Math.min(this.maxPermits, this.available + permits);
    this.tryProcessQueue();
  }

  /**
   * Execute a function with acquired permits
   */
  async withPermit<T>(fn: () => Promise<T> | T, permits: number = 1): Promise<T> {
    await this.acquire(permits);
    try {
      return await fn();
    } finally {
      this.release(permits);
    }
  }

  /**
   * Get current statistics
   */
  getStats(): SemaphoreStats {
    return {
      permits: this.maxPermits,
      available: this.available,
      waiting: this.queue.length,
    };
  }

  /**
   * Get available permits
   */
  getAvailable(): number {
    return this.available;
  }

  /**
   * Get number of waiting acquires
   */
  getWaiting(): number {
    return this.queue.length;
  }

  /**
   * Drain the semaphore (acquire all permits)
   */
  async drain(): Promise<void> {
    await this.acquire(this.maxPermits);
  }

  private tryProcessQueue(): void {
    if (!this.fair) {
      // Non-fair: try to satisfy any request that fits
      for (let i = 0; i < this.queue.length; i++) {
        const queued = this.queue[i];
        if (this.available >= queued.permits) {
          this.queue.splice(i, 1);
          this.available -= queued.permits;
          if (queued.timeoutId) clearTimeout(queued.timeoutId);
          queued.resolve();
          i--; // Adjust index after removal
        }
      }
    } else {
      // Fair: process in order (FIFO)
      while (this.queue.length > 0) {
        const queued = this.queue[0];
        if (this.available >= queued.permits) {
          this.queue.shift();
          this.available -= queued.permits;
          if (queued.timeoutId) clearTimeout(queued.timeoutId);
          queued.resolve();
        } else {
          break;
        }
      }
    }
  }
}

// ============================================
// Mutex
// ============================================

/**
 * Mutual exclusion lock (binary semaphore)
 */
export class Mutex {
  private semaphore: Semaphore;

  constructor(options?: MutexOptions) {
    this.semaphore = new Semaphore({
      permits: 1,
      timeout: options?.timeout,
      fair: true,
    });
  }

  /**
   * Acquire the lock
   */
  async lock(): Promise<void> {
    await this.semaphore.acquire();
  }

  /**
   * Try to acquire the lock without waiting
   */
  tryLock(): boolean {
    return this.semaphore.tryAcquire();
  }

  /**
   * Release the lock
   */
  unlock(): void {
    this.semaphore.release();
  }

  /**
   * Execute a function with the lock held
   */
  async withLock<T>(fn: () => Promise<T> | T): Promise<T> {
    return this.semaphore.withPermit(fn);
  }

  /**
   * Check if the lock is currently held
   */
  isLocked(): boolean {
    return this.semaphore.getAvailable() === 0;
  }
}

// ============================================
// ReadWrite Lock
// ============================================

/**
 * Read-write lock allowing multiple readers or single writer
 */
export class ReadWriteLock {
  private readers = 0;
  private writer = false;
  private readonly readerQueue: Array<{ resolve: () => void; reject: (e: Error) => void }> = [];
  private readonly writerQueue: Array<{ resolve: () => void; reject: (e: Error) => void }> = [];
  private readonly timeout?: number;

  constructor(options?: { timeout?: number }) {
    this.timeout = options?.timeout;
  }

  /**
   * Acquire read lock
   */
  async readLock(): Promise<void> {
    // Can acquire if no writer and no waiting writers (to prevent writer starvation)
    if (!this.writer && this.writerQueue.length === 0) {
      this.readers++;
      return;
    }

    return new Promise<void>((resolve, reject) => {
      const queued = { resolve, reject };
      this.readerQueue.push(queued);

      if (this.timeout) {
        setTimeout(() => {
          const index = this.readerQueue.indexOf(queued);
          if (index !== -1) {
            this.readerQueue.splice(index, 1);
            reject(new TimeoutError('Read lock acquisition timed out'));
          }
        }, this.timeout);
      }
    });
  }

  /**
   * Release read lock
   */
  readUnlock(): void {
    if (this.readers > 0) {
      this.readers--;
      this.tryProcessQueues();
    }
  }

  /**
   * Acquire write lock
   */
  async writeLock(): Promise<void> {
    if (!this.writer && this.readers === 0) {
      this.writer = true;
      return;
    }

    return new Promise<void>((resolve, reject) => {
      const queued = { resolve, reject };
      this.writerQueue.push(queued);

      if (this.timeout) {
        setTimeout(() => {
          const index = this.writerQueue.indexOf(queued);
          if (index !== -1) {
            this.writerQueue.splice(index, 1);
            reject(new TimeoutError('Write lock acquisition timed out'));
          }
        }, this.timeout);
      }
    });
  }

  /**
   * Release write lock
   */
  writeUnlock(): void {
    if (this.writer) {
      this.writer = false;
      this.tryProcessQueues();
    }
  }

  /**
   * Execute a function with read lock
   */
  async withReadLock<T>(fn: () => Promise<T> | T): Promise<T> {
    await this.readLock();
    try {
      return await fn();
    } finally {
      this.readUnlock();
    }
  }

  /**
   * Execute a function with write lock
   */
  async withWriteLock<T>(fn: () => Promise<T> | T): Promise<T> {
    await this.writeLock();
    try {
      return await fn();
    } finally {
      this.writeUnlock();
    }
  }

  /**
   * Get current state
   */
  getState(): { readers: number; writer: boolean; waitingReaders: number; waitingWriters: number } {
    return {
      readers: this.readers,
      writer: this.writer,
      waitingReaders: this.readerQueue.length,
      waitingWriters: this.writerQueue.length,
    };
  }

  private tryProcessQueues(): void {
    // Writers have priority when no readers
    if (this.readers === 0 && !this.writer && this.writerQueue.length > 0) {
      const queued = this.writerQueue.shift()!;
      this.writer = true;
      queued.resolve();
      return;
    }

    // Process readers if no writer
    if (!this.writer) {
      while (this.readerQueue.length > 0) {
        const queued = this.readerQueue.shift()!;
        this.readers++;
        queued.resolve();
      }
    }
  }
}

// ============================================
// Barrier
// ============================================

/**
 * Cyclic barrier for synchronizing multiple tasks
 */
export class Barrier {
  private readonly parties: number;
  private waiting = 0;
  private generation = 0;
  private waiters: Array<{ resolve: () => void; generation: number }> = [];

  constructor(parties: number) {
    if (parties <= 0) {
      throw new Error('Parties must be positive');
    }
    this.parties = parties;
  }

  /**
   * Wait at the barrier until all parties arrive
   */
  async await(): Promise<number> {
    const currentGeneration = this.generation;
    this.waiting++;

    if (this.waiting === this.parties) {
      // All parties have arrived - release everyone
      const index = this.waiting - 1;
      this.waiting = 0;
      this.generation++;

      for (const waiter of this.waiters) {
        if (waiter.generation === currentGeneration) {
          waiter.resolve();
        }
      }
      this.waiters = this.waiters.filter((w) => w.generation !== currentGeneration);

      return index;
    }

    // Wait for other parties
    return new Promise<number>((resolve) => {
      const index = this.waiting - 1;
      this.waiters.push({
        resolve: () => resolve(index),
        generation: currentGeneration,
      });
    });
  }

  /**
   * Get number of parties waiting
   */
  getWaiting(): number {
    return this.waiting;
  }

  /**
   * Get total number of parties
   */
  getParties(): number {
    return this.parties;
  }

  /**
   * Reset the barrier
   */
  reset(): void {
    this.waiting = 0;
    this.generation++;
    this.waiters = [];
  }
}

// ============================================
// CountDownLatch
// ============================================

/**
 * Countdown latch for waiting until count reaches zero
 */
export class CountDownLatch {
  private count: number;
  private waiters: Array<() => void> = [];

  constructor(count: number) {
    if (count < 0) {
      throw new Error('Count must be non-negative');
    }
    this.count = count;
  }

  /**
   * Decrement the count
   */
  countDown(): void {
    if (this.count > 0) {
      this.count--;
      if (this.count === 0) {
        for (const waiter of this.waiters) {
          waiter();
        }
        this.waiters = [];
      }
    }
  }

  /**
   * Wait until count reaches zero
   */
  async await(): Promise<void> {
    if (this.count === 0) {
      return;
    }

    return new Promise<void>((resolve) => {
      this.waiters.push(resolve);
    });
  }

  /**
   * Get current count
   */
  getCount(): number {
    return this.count;
  }
}

// ============================================
// Rate-Limited Pool
// ============================================

export interface PoolOptions<T> {
  /** Factory function to create resources */
  create: () => Promise<T> | T;
  /** Optional destroy function for cleanup */
  destroy?: (resource: T) => Promise<void> | void;
  /** Maximum pool size */
  maxSize: number;
  /** Minimum pool size to maintain */
  minSize?: number;
  /** Timeout for acquiring a resource (ms) */
  acquireTimeout?: number;
  /** Max time a resource can be idle before eviction (ms) */
  idleTimeout?: number;
  /** Validate resource before returning from pool */
  validate?: (resource: T) => Promise<boolean> | boolean;
}

interface PooledResource<T> {
  resource: T;
  lastUsed: number;
  created: number;
}

/**
 * Resource pool for managing expensive resources
 */
export class Pool<T> {
  private readonly options: Required<Pick<PoolOptions<T>, 'maxSize' | 'minSize'>> & PoolOptions<T>;
  private readonly available: PooledResource<T>[] = [];
  private readonly inUse = new Set<T>();
  private readonly waiters: Array<{
    resolve: (resource: T) => void;
    reject: (error: Error) => void;
  }> = [];
  private creating = 0;
  private closed = false;
  private evictionTimer?: ReturnType<typeof setInterval>;

  constructor(options: PoolOptions<T>) {
    this.options = {
      minSize: 0,
      ...options,
    };

    // Start eviction timer if idleTimeout is set
    if (this.options.idleTimeout) {
      this.evictionTimer = setInterval(() => {
        this.evictIdle();
      }, this.options.idleTimeout / 2);
    }

    // Pre-warm pool to minSize
    this.warmUp();
  }

  /**
   * Acquire a resource from the pool
   */
  async acquire(): Promise<T> {
    if (this.closed) {
      throw new Error('Pool is closed');
    }

    // Try to get an available resource
    while (this.available.length > 0) {
      const pooled = this.available.pop()!;

      // Validate if configured
      if (this.options.validate) {
        const valid = await this.options.validate(pooled.resource);
        if (!valid) {
          await this.destroyResource(pooled.resource);
          continue;
        }
      }

      this.inUse.add(pooled.resource);
      return pooled.resource;
    }

    // Create new resource if under max size
    const total = this.inUse.size + this.available.length + this.creating;
    if (total < this.options.maxSize) {
      return this.createAndAcquire();
    }

    // Wait for a resource to become available
    return new Promise<T>((resolve, reject) => {
      const waiter = { resolve, reject };
      this.waiters.push(waiter);

      if (this.options.acquireTimeout) {
        setTimeout(() => {
          const index = this.waiters.indexOf(waiter);
          if (index !== -1) {
            this.waiters.splice(index, 1);
            reject(new TimeoutError('Pool acquire timed out'));
          }
        }, this.options.acquireTimeout);
      }
    });
  }

  /**
   * Release a resource back to the pool
   */
  async release(resource: T): Promise<void> {
    if (!this.inUse.has(resource)) {
      return;
    }

    this.inUse.delete(resource);

    if (this.closed) {
      await this.destroyResource(resource);
      return;
    }

    // Try to satisfy a waiter
    if (this.waiters.length > 0) {
      const waiter = this.waiters.shift()!;
      this.inUse.add(resource);
      waiter.resolve(resource);
      return;
    }

    // Return to available pool
    this.available.push({
      resource,
      lastUsed: Date.now(),
      created: Date.now(),
    });
  }

  /**
   * Use a resource with automatic release
   */
  async use<R>(fn: (resource: T) => Promise<R> | R): Promise<R> {
    const resource = await this.acquire();
    try {
      return await fn(resource);
    } finally {
      await this.release(resource);
    }
  }

  /**
   * Get pool statistics
   */
  getStats(): { available: number; inUse: number; waiting: number; total: number } {
    return {
      available: this.available.length,
      inUse: this.inUse.size,
      waiting: this.waiters.length,
      total: this.available.length + this.inUse.size,
    };
  }

  /**
   * Close the pool and destroy all resources
   */
  async close(): Promise<void> {
    this.closed = true;

    if (this.evictionTimer) {
      clearInterval(this.evictionTimer);
    }

    // Reject all waiters
    for (const waiter of this.waiters) {
      waiter.reject(new Error('Pool is closed'));
    }
    this.waiters.length = 0;

    // Destroy all available resources
    for (const pooled of this.available) {
      await this.destroyResource(pooled.resource);
    }
    this.available.length = 0;
  }

  private async createAndAcquire(): Promise<T> {
    this.creating++;
    try {
      const resource = await this.options.create();
      this.inUse.add(resource);
      return resource;
    } finally {
      this.creating--;
    }
  }

  private async destroyResource(resource: T): Promise<void> {
    if (this.options.destroy) {
      await this.options.destroy(resource);
    }
  }

  private async warmUp(): Promise<void> {
    const toCreate = this.options.minSize - this.available.length - this.creating;
    for (let i = 0; i < toCreate; i++) {
      this.creating++;
      try {
        const resource = await this.options.create();
        this.available.push({
          resource,
          lastUsed: Date.now(),
          created: Date.now(),
        });
      } finally {
        this.creating--;
      }
    }
  }

  private evictIdle(): void {
    if (!this.options.idleTimeout) return;

    const now = Date.now();
    const minSize = this.options.minSize;
    let evicted = 0;

    for (let i = this.available.length - 1; i >= 0; i--) {
      if (this.available.length - evicted <= minSize) break;

      const pooled = this.available[i];
      if (now - pooled.lastUsed > this.options.idleTimeout) {
        this.available.splice(i, 1);
        this.destroyResource(pooled.resource);
        evicted++;
      }
    }
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a semaphore
 */
export function createSemaphore(options: SemaphoreOptions | number): Semaphore {
  return new Semaphore(options);
}

/**
 * Create a mutex
 */
export function createMutex(options?: MutexOptions): Mutex {
  return new Mutex(options);
}

/**
 * Create a read-write lock
 */
export function createReadWriteLock(options?: { timeout?: number }): ReadWriteLock {
  return new ReadWriteLock(options);
}

/**
 * Create a barrier
 */
export function createBarrier(parties: number): Barrier {
  return new Barrier(parties);
}

/**
 * Create a countdown latch
 */
export function createCountDownLatch(count: number): CountDownLatch {
  return new CountDownLatch(count);
}

/**
 * Create a resource pool
 */
export function createPool<T>(options: PoolOptions<T>): Pool<T> {
  return new Pool(options);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Limit concurrent execution of promises
 */
export async function mapWithConcurrency<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  concurrency: number
): Promise<R[]> {
  const semaphore = new Semaphore(concurrency);
  const results = await Promise.all(
    items.map(async (item, index) => {
      await semaphore.acquire();
      try {
        return await fn(item, index);
      } finally {
        semaphore.release();
      }
    })
  );
  return results;
}

/**
 * Execute functions sequentially
 */
export async function sequence<T>(fns: Array<() => Promise<T>>): Promise<T[]> {
  const results: T[] = [];
  for (const fn of fns) {
    results.push(await fn());
  }
  return results;
}

/**
 * Execute functions with rate limiting
 */
export async function rateLimit<T>(
  fns: Array<() => Promise<T>>,
  requestsPerSecond: number
): Promise<T[]> {
  const delayMs = 1000 / requestsPerSecond;
  const results: T[] = [];
  let lastExecution = 0;

  for (const fn of fns) {
    const now = Date.now();
    const timeSinceLast = now - lastExecution;
    if (timeSinceLast < delayMs) {
      await new Promise((resolve) => setTimeout(resolve, delayMs - timeSinceLast));
    }
    lastExecution = Date.now();
    results.push(await fn());
  }

  return results;
}
