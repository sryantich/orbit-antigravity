import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  Semaphore,
  Mutex,
  ReadWriteLock,
  Barrier,
  CountDownLatch,
  TimeoutError,
  SemaphoreAcquireError,
  createSemaphore,
  createMutex,
  createReadWriteLock,
  createBarrier,
  createCountDownLatch,
  createPool,
  mapWithConcurrency,
  sequence,
  rateLimit,
} from './concurrency';

describe('Concurrency Utilities', () => {
  describe('Semaphore', () => {
    it('allows acquisition up to limit', async () => {
      const sem = new Semaphore(3);

      expect(sem.tryAcquire()).toBe(true);
      expect(sem.tryAcquire()).toBe(true);
      expect(sem.tryAcquire()).toBe(true);
      expect(sem.tryAcquire()).toBe(false);

      expect(sem.getAvailable()).toBe(0);
    });

    it('releases permits correctly', async () => {
      const sem = new Semaphore(2);

      sem.tryAcquire();
      sem.tryAcquire();
      expect(sem.getAvailable()).toBe(0);

      sem.release();
      expect(sem.getAvailable()).toBe(1);

      sem.release();
      expect(sem.getAvailable()).toBe(2);
    });

    it('does not exceed max permits on release', () => {
      const sem = new Semaphore(2);

      sem.release();
      sem.release();
      sem.release();

      expect(sem.getAvailable()).toBe(2);
    });

    it('queues acquires when no permits available', async () => {
      const sem = new Semaphore(1);
      const order: number[] = [];

      sem.tryAcquire();

      const p1 = sem.acquire().then(() => order.push(1));
      const p2 = sem.acquire().then(() => order.push(2));

      // Release twice
      sem.release();
      await p1;
      sem.release();
      await p2;

      expect(order).toEqual([1, 2]);
    });

    it('supports multiple permits per acquire', async () => {
      const sem = new Semaphore(5);

      expect(sem.tryAcquire(3)).toBe(true);
      expect(sem.getAvailable()).toBe(2);

      expect(sem.tryAcquire(3)).toBe(false);
      expect(sem.tryAcquire(2)).toBe(true);
      expect(sem.getAvailable()).toBe(0);
    });

    it('throws on invalid permit count', async () => {
      const sem = new Semaphore(3);

      await expect(sem.acquire(0)).rejects.toThrow(SemaphoreAcquireError);
      await expect(sem.acquire(5)).rejects.toThrow(SemaphoreAcquireError);
    });

    it('withPermit executes and releases', async () => {
      const sem = new Semaphore(1);

      const result = await sem.withPermit(async () => {
        expect(sem.getAvailable()).toBe(0);
        return 'done';
      });

      expect(result).toBe('done');
      expect(sem.getAvailable()).toBe(1);
    });

    it('withPermit releases on error', async () => {
      const sem = new Semaphore(1);

      await expect(
        sem.withPermit(async () => {
          throw new Error('test');
        })
      ).rejects.toThrow('test');

      expect(sem.getAvailable()).toBe(1);
    });

    it('getStats returns correct values', async () => {
      const sem = new Semaphore(3);

      sem.tryAcquire();
      sem.acquire(); // Will wait (enqueued, but immediately satisfied since permits available)

      // Need to wait for the async acquire to complete
      await new Promise((resolve) => setTimeout(resolve, 0));

      const stats = sem.getStats();
      expect(stats.permits).toBe(3);
    });

    it('times out when configured', async () => {
      const sem = new Semaphore({ permits: 1, timeout: 50 });

      sem.tryAcquire();

      await expect(sem.acquire()).rejects.toThrow(TimeoutError);
    });

    it('drain acquires all permits', async () => {
      const sem = new Semaphore(3);

      await sem.drain();
      expect(sem.getAvailable()).toBe(0);
    });
  });

  describe('Mutex', () => {
    it('provides mutual exclusion', async () => {
      const mutex = new Mutex();
      const order: string[] = [];

      mutex.tryLock();

      const p1 = mutex.lock().then(() => {
        order.push('locked1');
        mutex.unlock();
      });

      const p2 = mutex.lock().then(() => {
        order.push('locked2');
        mutex.unlock();
      });

      mutex.unlock();
      await Promise.all([p1, p2]);

      expect(order).toEqual(['locked1', 'locked2']);
    });

    it('tryLock returns false when locked', () => {
      const mutex = new Mutex();

      expect(mutex.tryLock()).toBe(true);
      expect(mutex.tryLock()).toBe(false);
      expect(mutex.isLocked()).toBe(true);
    });

    it('withLock provides scoped locking', async () => {
      const mutex = new Mutex();

      const result = await mutex.withLock(async () => {
        expect(mutex.isLocked()).toBe(true);
        return 42;
      });

      expect(result).toBe(42);
      expect(mutex.isLocked()).toBe(false);
    });

    it('withLock releases on error', async () => {
      const mutex = new Mutex();

      await expect(
        mutex.withLock(async () => {
          throw new Error('test');
        })
      ).rejects.toThrow('test');

      expect(mutex.isLocked()).toBe(false);
    });
  });

  describe('ReadWriteLock', () => {
    it('allows multiple readers', async () => {
      const rwLock = new ReadWriteLock();

      await rwLock.readLock();
      await rwLock.readLock();
      await rwLock.readLock();

      const state = rwLock.getState();
      expect(state.readers).toBe(3);
      expect(state.writer).toBe(false);
    });

    it('blocks readers when writer holds lock', async () => {
      const rwLock = new ReadWriteLock();
      const order: string[] = [];

      await rwLock.writeLock();

      const readPromise = rwLock.readLock().then(() => {
        order.push('read');
        rwLock.readUnlock();
      });

      // Reader should be blocked
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(order).toEqual([]);

      rwLock.writeUnlock();
      await readPromise;

      expect(order).toEqual(['read']);
    });

    it('blocks writer when readers hold lock', async () => {
      const rwLock = new ReadWriteLock();
      const order: string[] = [];

      await rwLock.readLock();
      await rwLock.readLock();

      const writePromise = rwLock.writeLock().then(() => {
        order.push('write');
        rwLock.writeUnlock();
      });

      // Writer should be blocked
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(order).toEqual([]);

      rwLock.readUnlock();
      rwLock.readUnlock();
      await writePromise;

      expect(order).toEqual(['write']);
    });

    it('withReadLock provides scoped read locking', async () => {
      const rwLock = new ReadWriteLock();

      const result = await rwLock.withReadLock(async () => {
        const state = rwLock.getState();
        expect(state.readers).toBe(1);
        return 'read result';
      });

      expect(result).toBe('read result');
      expect(rwLock.getState().readers).toBe(0);
    });

    it('withWriteLock provides scoped write locking', async () => {
      const rwLock = new ReadWriteLock();

      const result = await rwLock.withWriteLock(async () => {
        const state = rwLock.getState();
        expect(state.writer).toBe(true);
        return 'write result';
      });

      expect(result).toBe('write result');
      expect(rwLock.getState().writer).toBe(false);
    });
  });

  describe('Barrier', () => {
    it('blocks until all parties arrive', async () => {
      const barrier = new Barrier(3);
      const arrived: number[] = [];

      const p1 = barrier.await().then((i) => arrived.push(i));
      const p2 = barrier.await().then((i) => arrived.push(i));

      // Should be waiting
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(arrived).toEqual([]);
      expect(barrier.getWaiting()).toBe(2);

      const p3 = barrier.await().then((i) => arrived.push(i));

      await Promise.all([p1, p2, p3]);

      expect(arrived.sort()).toEqual([0, 1, 2]);
    });

    it('returns arrival index', async () => {
      const barrier = new Barrier(2);

      const p1 = barrier.await();
      const p2 = barrier.await();

      const [i1, i2] = await Promise.all([p1, p2]);

      expect([i1, i2].sort()).toEqual([0, 1]);
    });

    it('resets for next cycle', async () => {
      const barrier = new Barrier(2);

      // First cycle
      const p1 = barrier.await();
      const p2 = barrier.await();
      await Promise.all([p1, p2]);

      expect(barrier.getWaiting()).toBe(0);

      // Second cycle
      const p3 = barrier.await();
      const p4 = barrier.await();
      await Promise.all([p3, p4]);

      expect(barrier.getWaiting()).toBe(0);
    });

    it('getParties returns correct count', () => {
      const barrier = new Barrier(5);
      expect(barrier.getParties()).toBe(5);
    });
  });

  describe('CountDownLatch', () => {
    it('blocks until count reaches zero', async () => {
      const latch = new CountDownLatch(3);
      let done = false;

      const waiter = latch.await().then(() => {
        done = true;
      });

      latch.countDown();
      expect(done).toBe(false);

      latch.countDown();
      expect(done).toBe(false);

      latch.countDown();
      await waiter;
      expect(done).toBe(true);
    });

    it('immediately resolves if count is zero', async () => {
      const latch = new CountDownLatch(0);

      await latch.await(); // Should not block
      expect(latch.getCount()).toBe(0);
    });

    it('countDown does not go below zero', () => {
      const latch = new CountDownLatch(1);

      latch.countDown();
      latch.countDown();
      latch.countDown();

      expect(latch.getCount()).toBe(0);
    });

    it('multiple waiters are all released', async () => {
      const latch = new CountDownLatch(1);
      let count = 0;

      const p1 = latch.await().then(() => count++);
      const p2 = latch.await().then(() => count++);
      const p3 = latch.await().then(() => count++);

      latch.countDown();
      await Promise.all([p1, p2, p3]);

      expect(count).toBe(3);
    });
  });

  describe('Pool', () => {
    it('creates resources on demand', async () => {
      let created = 0;
      const pool = createPool({
        create: () => {
          created++;
          return { id: created };
        },
        maxSize: 3,
      });

      const r1 = await pool.acquire();
      const r2 = await pool.acquire();

      expect(created).toBe(2);
      expect(r1.id).toBe(1);
      expect(r2.id).toBe(2);

      await pool.close();
    });

    it('reuses released resources', async () => {
      let created = 0;
      const pool = createPool({
        create: () => {
          created++;
          return { id: created };
        },
        maxSize: 1,
      });

      const r1 = await pool.acquire();
      await pool.release(r1);

      const r2 = await pool.acquire();
      expect(r2.id).toBe(1); // Same resource
      expect(created).toBe(1);

      await pool.close();
    });

    it('waits when pool is exhausted', async () => {
      const pool = createPool({
        create: () => ({ id: Date.now() }),
        maxSize: 1,
      });

      const r1 = await pool.acquire();
      let acquired = false;

      const acquirePromise = pool.acquire().then((r) => {
        acquired = true;
        return r;
      });

      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(acquired).toBe(false);

      await pool.release(r1);
      await acquirePromise;
      expect(acquired).toBe(true);

      await pool.close();
    });

    it('use provides scoped resource usage', async () => {
      const pool = createPool({
        create: () => ({ value: 42 }),
        maxSize: 1,
      });

      const result = await pool.use(async (resource) => {
        return resource.value * 2;
      });

      expect(result).toBe(84);
      expect(pool.getStats().available).toBe(1);

      await pool.close();
    });

    it('calls destroy on close', async () => {
      const destroyed: number[] = [];
      const pool = createPool({
        create: () => ({ id: Date.now() }),
        destroy: (r) => {
          destroyed.push(r.id);
        },
        maxSize: 2,
      });

      const r1 = await pool.acquire();
      const r2 = await pool.acquire();
      await pool.release(r1);
      await pool.release(r2);

      await pool.close();

      expect(destroyed.length).toBe(2);
    });

    it('getStats returns correct values', async () => {
      const pool = createPool({
        create: () => ({}),
        maxSize: 5,
      });

      const r1 = await pool.acquire();
      await pool.acquire();

      const stats = pool.getStats();
      expect(stats.inUse).toBe(2);
      expect(stats.available).toBe(0);
      expect(stats.total).toBe(2);

      await pool.release(r1);

      const stats2 = pool.getStats();
      expect(stats2.inUse).toBe(1);
      expect(stats2.available).toBe(1);

      await pool.close();
    });
  });

  describe('Factory Functions', () => {
    it('createSemaphore creates semaphore', () => {
      const sem = createSemaphore(3);
      expect(sem).toBeInstanceOf(Semaphore);
      expect(sem.getStats().permits).toBe(3);
    });

    it('createMutex creates mutex', () => {
      const mutex = createMutex();
      expect(mutex).toBeInstanceOf(Mutex);
    });

    it('createReadWriteLock creates read-write lock', () => {
      const rwLock = createReadWriteLock();
      expect(rwLock).toBeInstanceOf(ReadWriteLock);
    });

    it('createBarrier creates barrier', () => {
      const barrier = createBarrier(3);
      expect(barrier).toBeInstanceOf(Barrier);
      expect(barrier.getParties()).toBe(3);
    });

    it('createCountDownLatch creates latch', () => {
      const latch = createCountDownLatch(5);
      expect(latch).toBeInstanceOf(CountDownLatch);
      expect(latch.getCount()).toBe(5);
    });
  });

  describe('mapWithConcurrency', () => {
    it('limits concurrent executions', async () => {
      let maxConcurrent = 0;
      let current = 0;

      const items = [1, 2, 3, 4, 5];
      const results = await mapWithConcurrency(
        items,
        async (item) => {
          current++;
          maxConcurrent = Math.max(maxConcurrent, current);
          await new Promise((resolve) => setTimeout(resolve, 10));
          current--;
          return item * 2;
        },
        2
      );

      expect(results).toEqual([2, 4, 6, 8, 10]);
      expect(maxConcurrent).toBeLessThanOrEqual(2);
    });

    it('preserves order', async () => {
      const items = [3, 1, 4, 1, 5];
      const results = await mapWithConcurrency(
        items,
        async (item) => {
          await new Promise((resolve) => setTimeout(resolve, Math.random() * 10));
          return item;
        },
        2
      );

      expect(results).toEqual([3, 1, 4, 1, 5]);
    });
  });

  describe('sequence', () => {
    it('executes functions in order', async () => {
      const order: number[] = [];

      const fns = [
        async () => {
          order.push(1);
          return 'a';
        },
        async () => {
          order.push(2);
          return 'b';
        },
        async () => {
          order.push(3);
          return 'c';
        },
      ];

      const results = await sequence(fns);

      expect(order).toEqual([1, 2, 3]);
      expect(results).toEqual(['a', 'b', 'c']);
    });
  });

  describe('rateLimit', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('limits execution rate', async () => {
      vi.useRealTimers(); // Need real timers for this test

      const timestamps: number[] = [];
      const fns = [
        async () => {
          timestamps.push(Date.now());
          return 1;
        },
        async () => {
          timestamps.push(Date.now());
          return 2;
        },
        async () => {
          timestamps.push(Date.now());
          return 3;
        },
      ];

      const results = await rateLimit(fns, 10); // 10 per second = 100ms between

      expect(results).toEqual([1, 2, 3]);

      // Check that calls were spaced appropriately
      if (timestamps.length >= 2) {
        const gap = timestamps[1] - timestamps[0];
        expect(gap).toBeGreaterThanOrEqual(90); // Allow some tolerance
      }
    });
  });

  describe('Error classes', () => {
    it('TimeoutError has correct properties', () => {
      const error = new TimeoutError('custom message');
      expect(error.name).toBe('TimeoutError');
      expect(error.message).toBe('custom message');
    });

    it('TimeoutError uses default message', () => {
      const error = new TimeoutError();
      expect(error.message).toBe('Operation timed out');
    });

    it('SemaphoreAcquireError has correct properties', () => {
      const error = new SemaphoreAcquireError('custom message');
      expect(error.name).toBe('SemaphoreAcquireError');
      expect(error.message).toBe('custom message');
    });
  });
});
