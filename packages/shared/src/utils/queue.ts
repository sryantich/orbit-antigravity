/**
 * Task queue utilities for job management
 */

// ============================================
// Types
// ============================================

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';

export interface Task<T = unknown, R = unknown> {
  id: string;
  data: T;
  status: TaskStatus;
  priority: TaskPriority;
  sequence: number;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  result?: R;
  error?: Error;
  retries: number;
  maxRetries: number;
  timeout?: number;
  metadata?: Record<string, unknown>;
}

export interface QueueOptions {
  /** Maximum concurrent tasks */
  concurrency?: number;
  /** Default task timeout (ms) */
  timeout?: number;
  /** Default max retries */
  maxRetries?: number;
  /** Retry delay (ms) or function */
  retryDelay?: number | ((attempt: number) => number);
  /** Process tasks in FIFO order (default: true, false = priority-based) */
  fifo?: boolean;
}

export interface TaskOptions {
  /** Task priority */
  priority?: TaskPriority;
  /** Task timeout (ms) */
  timeout?: number;
  /** Max retries for this task */
  maxRetries?: number;
  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

export interface QueueStats {
  pending: number;
  running: number;
  completed: number;
  failed: number;
  cancelled: number;
  total: number;
}

export type TaskHandler<T, R> = (data: T, task: Task<T, R>) => Promise<R> | R;

export type QueueEventType =
  | 'task:added'
  | 'task:started'
  | 'task:completed'
  | 'task:failed'
  | 'task:retry'
  | 'task:cancelled'
  | 'queue:empty'
  | 'queue:drained';

export interface QueueEvent<T = unknown, R = unknown> {
  type: QueueEventType;
  task: Task<T, R>;
  timestamp: number;
}

// ============================================
// Priority Queue (Min-Heap)
// ============================================

const PRIORITY_VALUES: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
};

class PriorityQueue<T> {
  private heap: T[] = [];
  private comparator: (a: T, b: T) => number;

  constructor(comparator: (a: T, b: T) => number) {
    this.comparator = comparator;
  }

  enqueue(item: T): void {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  dequeue(): T | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const result = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);
    return result;
  }

  peek(): T | undefined {
    return this.heap[0];
  }

  size(): number {
    return this.heap.length;
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  clear(): void {
    this.heap = [];
  }

  toArray(): T[] {
    return [...this.heap];
  }

  remove(predicate: (item: T) => boolean): T | undefined {
    const index = this.heap.findIndex(predicate);
    if (index === -1) return undefined;

    const item = this.heap[index];
    const last = this.heap.pop()!;

    if (index < this.heap.length) {
      this.heap[index] = last;
      this.bubbleDown(index);
      this.bubbleUp(index);
    }

    return item;
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.comparator(this.heap[index], this.heap[parentIndex]) >= 0) break;
      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    const length = this.heap.length;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      let smallest = index;

      if (leftChild < length && this.comparator(this.heap[leftChild], this.heap[smallest]) < 0) {
        smallest = leftChild;
      }
      if (rightChild < length && this.comparator(this.heap[rightChild], this.heap[smallest]) < 0) {
        smallest = rightChild;
      }

      if (smallest === index) break;

      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}

// ============================================
// Task Queue
// ============================================

let taskIdCounter = 0;

function generateTaskId(): string {
  return `task_${Date.now()}_${++taskIdCounter}`;
}

/**
 * Task queue for managing async jobs
 */
export class TaskQueue<T = unknown, R = unknown> {
  private queue: PriorityQueue<Task<T, R>>;
  private running = new Map<string, Task<T, R>>();
  private completed = new Map<string, Task<T, R>>();
  private failed = new Map<string, Task<T, R>>();
  private cancelled = new Set<string>();
  private handler: TaskHandler<T, R>;
  private options: Required<Pick<QueueOptions, 'concurrency' | 'maxRetries' | 'fifo'>> &
    QueueOptions;
  private listeners = new Map<QueueEventType, Set<(event: QueueEvent<T, R>) => void>>();
  private processing = false;
  private paused = false;

  constructor(handler: TaskHandler<T, R>, options: QueueOptions = {}) {
    this.handler = handler;
    this.options = {
      concurrency: 1,
      maxRetries: 0,
      fifo: true,
      ...options,
    };

    // Priority queue comparator
    this.queue = new PriorityQueue<Task<T, R>>((a, b) => {
      if (this.options.fifo) {
        // FIFO within same priority
        const priorityDiff = PRIORITY_VALUES[a.priority] - PRIORITY_VALUES[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return a.sequence - b.sequence;
      }
      // Pure priority-based
      return PRIORITY_VALUES[a.priority] - PRIORITY_VALUES[b.priority];
    });
  }

  /**
   * Add a task to the queue
   */
  add(data: T, options: TaskOptions = {}): Task<T, R> {
    const task: Task<T, R> = {
      id: generateTaskId(),
      data,
      status: 'pending',
      priority: options.priority ?? 'normal',
      sequence: ++taskIdCounter,
      createdAt: Date.now(),
      retries: 0,
      maxRetries: options.maxRetries ?? this.options.maxRetries,
      timeout: options.timeout ?? this.options.timeout,
      metadata: options.metadata,
    };

    this.queue.enqueue(task);
    this.emit('task:added', task);
    this.process();

    return task;
  }

  /**
   * Add multiple tasks
   */
  addAll(items: Array<{ data: T; options?: TaskOptions }>): Task<T, R>[] {
    return items.map(({ data, options }) => this.add(data, options));
  }

  /**
   * Get a task by ID
   */
  get(id: string): Task<T, R> | undefined {
    // Check running tasks
    if (this.running.has(id)) {
      return this.running.get(id);
    }

    // Check completed tasks
    if (this.completed.has(id)) {
      return this.completed.get(id);
    }

    // Check failed tasks
    if (this.failed.has(id)) {
      return this.failed.get(id);
    }

    // Check queue
    for (const task of this.queue.toArray()) {
      if (task.id === id) return task;
    }

    return undefined;
  }

  /**
   * Cancel a task
   */
  cancel(id: string): boolean {
    // Can't cancel running tasks directly
    if (this.running.has(id)) {
      this.cancelled.add(id);
      return true;
    }

    // Remove from queue
    const task = this.queue.remove((t) => t.id === id);
    if (task) {
      task.status = 'cancelled';
      this.emit('task:cancelled', task);
      return true;
    }

    return false;
  }

  /**
   * Pause the queue
   */
  pause(): void {
    this.paused = true;
  }

  /**
   * Resume the queue
   */
  resume(): void {
    this.paused = false;
    this.process();
  }

  /**
   * Check if queue is paused
   */
  isPaused(): boolean {
    return this.paused;
  }

  /**
   * Clear pending tasks
   */
  clear(): void {
    this.queue.clear();
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    return {
      pending: this.queue.size(),
      running: this.running.size,
      completed: this.completed.size,
      failed: this.failed.size,
      cancelled: this.cancelled.size,
      total:
        this.queue.size() +
        this.running.size +
        this.completed.size +
        this.failed.size +
        this.cancelled.size,
    };
  }

  /**
   * Get pending tasks
   */
  getPending(): Task<T, R>[] {
    return this.queue.toArray();
  }

  /**
   * Get running tasks
   */
  getRunning(): Task<T, R>[] {
    return Array.from(this.running.values());
  }

  /**
   * Wait for queue to drain (all tasks complete)
   */
  async drain(): Promise<void> {
    if (this.queue.isEmpty() && this.running.size === 0) {
      return;
    }

    return new Promise((resolve) => {
      const handler = () => {
        this.off('queue:drained', handler);
        resolve();
      };
      this.on('queue:drained', handler);
    });
  }

  /**
   * Wait for a specific task to complete
   */
  async waitFor(id: string): Promise<Task<T, R> | undefined> {
    const task = this.get(id);
    if (!task) return undefined;

    if (task.status === 'completed' || task.status === 'failed' || task.status === 'cancelled') {
      return task;
    }

    return new Promise((resolve) => {
      const handler = (event: QueueEvent<T, R>) => {
        if (event.task.id === id) {
          this.off('task:completed', handler);
          this.off('task:failed', handler);
          this.off('task:cancelled', handler);
          resolve(event.task);
        }
      };
      this.on('task:completed', handler);
      this.on('task:failed', handler);
      this.on('task:cancelled', handler);
    });
  }

  /**
   * Subscribe to queue events
   */
  on(event: QueueEventType, handler: (event: QueueEvent<T, R>) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);

    return () => {
      this.listeners.get(event)?.delete(handler);
    };
  }

  /**
   * Unsubscribe from queue events
   */
  off(event: QueueEventType, handler: (event: QueueEvent<T, R>) => void): void {
    this.listeners.get(event)?.delete(handler);
  }

  private emit(type: QueueEventType, task: Task<T, R>): void {
    const event: QueueEvent<T, R> = { type, task, timestamp: Date.now() };
    this.listeners.get(type)?.forEach((handler) => handler(event));
  }

  private async process(): Promise<void> {
    if (this.processing || this.paused) return;
    this.processing = true;

    try {
      while (
        !this.paused &&
        this.running.size < this.options.concurrency &&
        !this.queue.isEmpty()
      ) {
        const task = this.queue.dequeue()!;
        this.processTask(task);
      }
    } finally {
      this.processing = false;
    }

    // Check if drained
    if (this.queue.isEmpty() && this.running.size === 0) {
      const event: QueueEvent<T, R> = {
        type: 'queue:drained',
        task: {} as Task<T, R>,
        timestamp: Date.now(),
      };
      this.listeners.get('queue:drained')?.forEach((handler) => handler(event));
    }
  }

  private async processTask(task: Task<T, R>): Promise<void> {
    // Check if cancelled
    if (this.cancelled.has(task.id)) {
      this.cancelled.delete(task.id);
      task.status = 'cancelled';
      this.emit('task:cancelled', task);
      this.process();
      return;
    }

    task.status = 'running';
    task.startedAt = Date.now();
    this.running.set(task.id, task);
    this.emit('task:started', task);

    try {
      // Execute with optional timeout
      const result = task.timeout
        ? await this.withTimeout(this.handler(task.data, task), task.timeout)
        : await this.handler(task.data, task);

      // Check if cancelled while running
      if (this.cancelled.has(task.id)) {
        this.cancelled.delete(task.id);
        task.status = 'cancelled';
        this.running.delete(task.id);
        this.emit('task:cancelled', task);
      } else {
        task.status = 'completed';
        task.completedAt = Date.now();
        task.result = result;
        this.running.delete(task.id);
        this.completed.set(task.id, task);
        this.emit('task:completed', task);
      }
    } catch (error) {
      task.error = error as Error;

      // Check if should retry
      if (task.retries < task.maxRetries) {
        task.retries++;
        task.status = 'pending';
        this.running.delete(task.id);
        this.emit('task:retry', task);

        // Retry delay
        const delay = this.getRetryDelay(task.retries);
        if (delay > 0) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        this.queue.enqueue(task);
      } else {
        task.status = 'failed';
        task.completedAt = Date.now();
        this.running.delete(task.id);
        this.failed.set(task.id, task);
        this.emit('task:failed', task);
      }
    }

    // Process next
    this.process();
  }

  private async withTimeout<V>(promise: Promise<V>, timeout: number): Promise<V> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Task timed out after ${timeout}ms`)), timeout)
      ),
    ]);
  }

  private getRetryDelay(attempt: number): number {
    const { retryDelay } = this.options;
    if (!retryDelay) return 0;
    if (typeof retryDelay === 'function') return retryDelay(attempt);
    return retryDelay;
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a task queue
 */
export function createTaskQueue<T = unknown, R = unknown>(
  handler: TaskHandler<T, R>,
  options?: QueueOptions
): TaskQueue<T, R> {
  return new TaskQueue(handler, options);
}

/**
 * Create a simple FIFO queue
 */
export function createFifoQueue<T = unknown, R = unknown>(
  handler: TaskHandler<T, R>,
  concurrency: number = 1
): TaskQueue<T, R> {
  return new TaskQueue(handler, { concurrency, fifo: true });
}

/**
 * Create a priority queue
 */
export function createPriorityTaskQueue<T = unknown, R = unknown>(
  handler: TaskHandler<T, R>,
  concurrency: number = 1
): TaskQueue<T, R> {
  return new TaskQueue(handler, { concurrency, fifo: false });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Process items in parallel with a limit
 */
export async function parallel<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  concurrency: number = Infinity
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let currentIndex = 0;

  const processNext = async (): Promise<void> => {
    while (currentIndex < items.length) {
      const index = currentIndex++;
      results[index] = await fn(items[index], index);
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => processNext());

  await Promise.all(workers);
  return results;
}

/**
 * Process items with a rate limit
 */
export async function rateLimitedMap<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  itemsPerSecond: number
): Promise<R[]> {
  const results: R[] = [];
  const delayMs = 1000 / itemsPerSecond;
  let lastExecution = 0;

  for (let i = 0; i < items.length; i++) {
    const now = Date.now();
    const timeSinceLast = now - lastExecution;
    if (timeSinceLast < delayMs && i > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs - timeSinceLast));
    }
    lastExecution = Date.now();
    results.push(await fn(items[i], i));
  }

  return results;
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    factor?: number;
  } = {}
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, maxDelay = 30000, factor = 2 } = options;

  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        const delay = Math.min(baseDelay * Math.pow(factor, attempt), maxDelay);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
