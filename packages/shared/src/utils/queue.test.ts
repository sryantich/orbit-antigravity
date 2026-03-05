import { describe, it, expect, vi } from 'vitest';
import {
  createTaskQueue,
  createFifoQueue,
  createPriorityTaskQueue,
  parallel,
  rateLimitedMap,
  retryWithBackoff,
} from './queue';

describe('Queue Utilities', () => {
  describe('TaskQueue', () => {
    it('processes tasks in order', async () => {
      const processed: number[] = [];
      const queue = createTaskQueue<number, void>(async (data) => {
        processed.push(data);
      });

      queue.add(1);
      queue.add(2);
      queue.add(3);

      await queue.drain();

      expect(processed).toEqual([1, 2, 3]);
    });

    it('respects concurrency limit', async () => {
      let concurrent = 0;
      let maxConcurrent = 0;

      const queue = createTaskQueue<number, void>(
        async () => {
          concurrent++;
          maxConcurrent = Math.max(maxConcurrent, concurrent);
          await new Promise((resolve) => setTimeout(resolve, 10));
          concurrent--;
        },
        { concurrency: 2 }
      );

      queue.add(1);
      queue.add(2);
      queue.add(3);
      queue.add(4);

      await queue.drain();

      expect(maxConcurrent).toBe(2);
    });

    it('handles task completion', async () => {
      const queue = createTaskQueue<number, number>(async (data) => data * 2);

      const task = queue.add(5);
      const completed = await queue.waitFor(task.id);

      expect(completed?.status).toBe('completed');
      expect(completed?.result).toBe(10);
    });

    it('handles task failure', async () => {
      const queue = createTaskQueue<number, never>(async () => {
        throw new Error('Task failed');
      });

      const task = queue.add(1);
      const failed = await queue.waitFor(task.id);

      expect(failed?.status).toBe('failed');
      expect(failed?.error?.message).toBe('Task failed');
    });

    it('retries failed tasks', async () => {
      let attempts = 0;
      const queue = createTaskQueue<number, string>(
        async () => {
          attempts++;
          if (attempts < 3) {
            throw new Error('Retry me');
          }
          return 'success';
        },
        { maxRetries: 3, retryDelay: 10 }
      );

      const task = queue.add(1);
      const completed = await queue.waitFor(task.id);

      expect(completed?.status).toBe('completed');
      expect(completed?.result).toBe('success');
      expect(attempts).toBe(3);
    });

    it('emits events', async () => {
      const events: string[] = [];
      const queue = createTaskQueue<number, number>(async (data) => data * 2);

      queue.on('task:added', () => events.push('added'));
      queue.on('task:started', () => events.push('started'));
      queue.on('task:completed', () => events.push('completed'));

      queue.add(1);
      await queue.drain();

      expect(events).toEqual(['added', 'started', 'completed']);
    });

    it('can pause and resume', async () => {
      const processed: number[] = [];
      const queue = createTaskQueue<number, void>(async (data) => {
        processed.push(data);
      });

      queue.add(1);
      queue.add(2);
      queue.pause();
      queue.add(3);

      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(processed.length).toBeLessThan(3);
      expect(queue.isPaused()).toBe(true);

      queue.resume();
      await queue.drain();

      expect(processed).toEqual([1, 2, 3]);
    });

    it('can cancel pending tasks', async () => {
      const processed: number[] = [];
      const queue = createTaskQueue<number, void>(
        async (data) => {
          await new Promise((resolve) => setTimeout(resolve, 20));
          processed.push(data);
        },
        { concurrency: 1 }
      );

      queue.add(1);
      const task2 = queue.add(2);
      queue.add(3);

      queue.cancel(task2.id);
      await queue.drain();

      expect(processed).toEqual([1, 3]);
    });

    it('can get task by ID', () => {
      const queue = createTaskQueue<number, number>(async (data) => data);

      const task = queue.add(42);
      const found = queue.get(task.id);

      expect(found).toBeDefined();
      expect(found?.data).toBe(42);
    });

    it('returns queue statistics', async () => {
      const queue = createTaskQueue<number, void>(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });

      queue.add(1);
      queue.add(2);
      queue.add(3);

      const stats = queue.getStats();
      expect(stats.pending + stats.running).toBe(3);
    });

    it('handles task timeout', async () => {
      const queue = createTaskQueue<number, void>(
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
        },
        { timeout: 20 }
      );

      const task = queue.add(1);
      const result = await queue.waitFor(task.id);

      expect(result?.status).toBe('failed');
      expect(result?.error?.message).toContain('timed out');
    });

    it('addAll adds multiple tasks', async () => {
      const processed: number[] = [];
      const queue = createTaskQueue<number, void>(async (data) => {
        processed.push(data);
      });

      queue.addAll([{ data: 1 }, { data: 2 }, { data: 3 }]);
      await queue.drain();

      expect(processed).toEqual([1, 2, 3]);
    });

    it('clear removes pending tasks', () => {
      const queue = createTaskQueue<number, void>(async () => {});

      queue.add(1);
      queue.add(2);
      queue.pause();
      queue.add(3);
      queue.clear();

      expect(queue.getStats().pending).toBe(0);
    });

    it('getPending returns pending tasks', () => {
      const queue = createTaskQueue<number, void>(async () => {});
      queue.pause();

      queue.add(1);
      queue.add(2);

      const pending = queue.getPending();
      expect(pending.length).toBe(2);
      expect(pending[0].data).toBe(1);
    });

    it('getRunning returns running tasks', async () => {
      const queue = createTaskQueue<number, void>(
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
        },
        { concurrency: 2 }
      );

      queue.add(1);
      queue.add(2);

      await new Promise((resolve) => setTimeout(resolve, 10));

      const running = queue.getRunning();
      expect(running.length).toBe(2);
    });
  });

  describe('Priority Queue', () => {
    it('processes high priority tasks first', async () => {
      const processed: number[] = [];
      const queue = createPriorityTaskQueue<number, void>(async (data) => {
        processed.push(data);
      }, 1);

      queue.pause();
      queue.add(1, { priority: 'low' });
      queue.add(2, { priority: 'high' });
      queue.add(3, { priority: 'normal' });
      queue.add(4, { priority: 'critical' });
      queue.resume();

      await queue.drain();

      expect(processed).toEqual([4, 2, 3, 1]);
    });

    it('createFifoQueue maintains FIFO within priority', async () => {
      const processed: number[] = [];
      const queue = createFifoQueue<number, void>(async (data) => {
        processed.push(data);
      }, 1);

      queue.pause();
      queue.add(1, { priority: 'normal' });
      queue.add(2, { priority: 'normal' });
      queue.add(3, { priority: 'high' });
      queue.add(4, { priority: 'normal' });
      queue.resume();

      await queue.drain();

      // High priority first, then normal in FIFO order
      expect(processed).toEqual([3, 1, 2, 4]);
    });
  });

  describe('parallel', () => {
    it('processes items in parallel', async () => {
      const results = await parallel([1, 2, 3, 4], async (x) => x * 2, 4);

      expect(results).toEqual([2, 4, 6, 8]);
    });

    it('respects concurrency limit', async () => {
      let concurrent = 0;
      let maxConcurrent = 0;

      await parallel(
        [1, 2, 3, 4, 5],
        async () => {
          concurrent++;
          maxConcurrent = Math.max(maxConcurrent, concurrent);
          await new Promise((resolve) => setTimeout(resolve, 10));
          concurrent--;
        },
        2
      );

      expect(maxConcurrent).toBeLessThanOrEqual(2);
    });

    it('maintains order in results', async () => {
      const results = await parallel(
        [1, 2, 3],
        async (x, i) => {
          await new Promise((resolve) => setTimeout(resolve, (3 - i) * 10));
          return x * 10;
        },
        3
      );

      expect(results).toEqual([10, 20, 30]);
    });
  });

  describe('rateLimitedMap', () => {
    it('processes items with rate limit', async () => {
      const timestamps: number[] = [];

      await rateLimitedMap(
        [1, 2, 3],
        async () => {
          timestamps.push(Date.now());
        },
        10 // 10 items per second = 100ms between items
      );

      expect(timestamps.length).toBe(3);
      if (timestamps.length >= 2) {
        const gap = timestamps[1] - timestamps[0];
        expect(gap).toBeGreaterThanOrEqual(90); // Allow some tolerance
      }
    });
  });

  describe('retryWithBackoff', () => {
    it('succeeds on first try', async () => {
      const fn = vi.fn().mockResolvedValue('success');

      const result = await retryWithBackoff(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('retries on failure', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      const result = await retryWithBackoff(fn, {
        maxRetries: 3,
        baseDelay: 10,
      });

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('throws after max retries', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('always fails'));

      await expect(retryWithBackoff(fn, { maxRetries: 2, baseDelay: 10 })).rejects.toThrow(
        'always fails'
      );

      expect(fn).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it('uses exponential backoff', async () => {
      const timestamps: number[] = [];
      const fn = vi.fn().mockImplementation(async () => {
        timestamps.push(Date.now());
        throw new Error('fail');
      });

      await expect(
        retryWithBackoff(fn, {
          maxRetries: 2,
          baseDelay: 50,
          factor: 2,
        })
      ).rejects.toThrow();

      // First retry should be ~50ms, second should be ~100ms
      if (timestamps.length >= 2) {
        const firstDelay = timestamps[1] - timestamps[0];
        expect(firstDelay).toBeGreaterThanOrEqual(40);
      }
    });
  });

  describe('TaskQueue events', () => {
    it('can unsubscribe from events', async () => {
      const queue = createTaskQueue<number, number>(async (data) => data);
      const handler = vi.fn();

      const unsubscribe = queue.on('task:completed', handler);
      queue.add(1);
      await queue.drain();
      expect(handler).toHaveBeenCalledTimes(1);

      unsubscribe();
      queue.add(2);
      await queue.drain();
      expect(handler).toHaveBeenCalledTimes(1); // Still 1
    });

    it('emits queue:drained when empty', async () => {
      const queue = createTaskQueue<number, void>(async () => {});
      const drainHandler = vi.fn();

      queue.on('queue:drained', drainHandler);
      queue.add(1);
      queue.add(2);

      await queue.drain();

      expect(drainHandler).toHaveBeenCalled();
    });

    it('emits task:retry on retry', async () => {
      let attempts = 0;
      const queue = createTaskQueue<number, void>(
        async () => {
          attempts++;
          if (attempts < 2) {
            throw new Error('retry');
          }
        },
        { maxRetries: 2, retryDelay: 10 }
      );

      const retryHandler = vi.fn();
      queue.on('task:retry', retryHandler);

      queue.add(1);
      await queue.drain();

      expect(retryHandler).toHaveBeenCalledTimes(1);
    });
  });
});
