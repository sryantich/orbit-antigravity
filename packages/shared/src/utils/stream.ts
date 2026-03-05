/**
 * Stream and async iterator utilities
 */

// ============================================
// Types
// ============================================

export type AsyncIterableInput<T> = AsyncIterable<T> | Iterable<T> | T[];

export interface StreamOptions {
  /** Signal to abort the stream */
  signal?: AbortSignal;
}

export interface BufferedStreamOptions extends StreamOptions {
  /** Maximum buffer size */
  maxBuffer?: number;
  /** High water mark for backpressure */
  highWaterMark?: number;
}

export interface ChunkOptions {
  /** Size of each chunk */
  size: number;
  /** Whether to include incomplete final chunk */
  includePartial?: boolean;
}

// ============================================
// Errors
// ============================================

export class StreamAbortedError extends Error {
  constructor(message: string = 'Stream was aborted') {
    super(message);
    this.name = 'StreamAbortedError';
  }
}

export class StreamTimeoutError extends Error {
  constructor(timeout: number) {
    super(`Stream timed out after ${timeout}ms`);
    this.name = 'StreamTimeoutError';
  }
}

// ============================================
// Stream Creation
// ============================================

/**
 * Create an async iterable from an array
 */
export async function* fromArray<T>(array: T[]): AsyncGenerator<T> {
  for (const item of array) {
    yield item;
  }
}

/**
 * Create an async iterable from a promise
 */
export async function* fromPromise<T>(promise: Promise<T>): AsyncGenerator<T> {
  yield await promise;
}

/**
 * Create an async iterable that emits values at intervals
 */
export async function* interval(ms: number, options?: StreamOptions): AsyncGenerator<number> {
  let count = 0;
  while (true) {
    if (options?.signal?.aborted) {
      throw new StreamAbortedError();
    }
    await new Promise((resolve) => setTimeout(resolve, ms));
    yield count++;
  }
}

/**
 * Create an async iterable from an event emitter pattern
 */
export function fromEventPattern<T>(
  addHandler: (handler: (value: T) => void) => void,
  removeHandler: (handler: (value: T) => void) => void,
  options?: StreamOptions
): AsyncGenerator<T> {
  const queue: T[] = [];
  let resolve: ((value: IteratorResult<T>) => void) | null = null;
  let done = false;

  const handler = (value: T) => {
    if (done) return;
    if (resolve) {
      resolve({ value, done: false });
      resolve = null;
    } else {
      queue.push(value);
    }
  };

  addHandler(handler);

  const cleanup = () => {
    done = true;
    removeHandler(handler);
    if (resolve) {
      resolve({ value: undefined as T, done: true });
    }
  };

  if (options?.signal) {
    options.signal.addEventListener('abort', cleanup, { once: true });
  }

  return {
    async next(): Promise<IteratorResult<T>> {
      if (done) {
        return { value: undefined as T, done: true };
      }
      if (queue.length > 0) {
        return { value: queue.shift()!, done: false };
      }
      return new Promise((res) => {
        resolve = res;
      });
    },
    async return(): Promise<IteratorResult<T>> {
      cleanup();
      return { value: undefined as T, done: true };
    },
    async throw(error: Error): Promise<IteratorResult<T>> {
      cleanup();
      throw error;
    },
    [Symbol.asyncIterator]() {
      return this;
    },
  };
}

/**
 * Create an empty async iterable
 */
export async function* empty<T>(): AsyncGenerator<T> {
  // Yields nothing
}

/**
 * Create an async iterable that throws an error
 */
// eslint-disable-next-line require-yield
export async function* throwError<T>(error: Error): AsyncGenerator<T> {
  throw error;
}

/**
 * Create a range of numbers as async iterable
 */
export async function* range(start: number, end: number, step: number = 1): AsyncGenerator<number> {
  for (let i = start; step > 0 ? i < end : i > end; i += step) {
    yield i;
  }
}

// ============================================
// Stream Transformers
// ============================================

/**
 * Map each value in the stream
 */
export async function* map<T, R>(
  source: AsyncIterableInput<T>,
  fn: (value: T, index: number) => R | Promise<R>
): AsyncGenerator<R> {
  let index = 0;
  for await (const value of source) {
    yield await fn(value, index++);
  }
}

/**
 * Filter values in the stream
 */
export async function* filter<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): AsyncGenerator<T> {
  let index = 0;
  for await (const value of source) {
    if (await predicate(value, index++)) {
      yield value;
    }
  }
}

/**
 * Take first n values from the stream
 */
export async function* take<T>(source: AsyncIterableInput<T>, count: number): AsyncGenerator<T> {
  let taken = 0;
  for await (const value of source) {
    if (taken >= count) break;
    yield value;
    taken++;
  }
}

/**
 * Skip first n values from the stream
 */
export async function* skip<T>(source: AsyncIterableInput<T>, count: number): AsyncGenerator<T> {
  let skipped = 0;
  for await (const value of source) {
    if (skipped < count) {
      skipped++;
      continue;
    }
    yield value;
  }
}

/**
 * Take values while predicate is true
 */
export async function* takeWhile<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): AsyncGenerator<T> {
  let index = 0;
  for await (const value of source) {
    if (!(await predicate(value, index++))) break;
    yield value;
  }
}

/**
 * Skip values while predicate is true
 */
export async function* skipWhile<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): AsyncGenerator<T> {
  let index = 0;
  let skipping = true;
  for await (const value of source) {
    if (skipping && (await predicate(value, index++))) {
      continue;
    }
    skipping = false;
    yield value;
  }
}

/**
 * Flatten nested iterables
 */
export async function* flatten<T>(
  source: AsyncIterableInput<AsyncIterableInput<T>>
): AsyncGenerator<T> {
  for await (const inner of source) {
    for await (const value of inner) {
      yield value;
    }
  }
}

/**
 * FlatMap: map then flatten
 */
export async function* flatMap<T, R>(
  source: AsyncIterableInput<T>,
  fn: (value: T, index: number) => AsyncIterableInput<R> | Promise<AsyncIterableInput<R>>
): AsyncGenerator<R> {
  let index = 0;
  for await (const value of source) {
    const result = await fn(value, index++);
    for await (const inner of result) {
      yield inner;
    }
  }
}

/**
 * Chunk values into arrays of specified size
 */
export async function* chunk<T>(
  source: AsyncIterableInput<T>,
  options: ChunkOptions | number
): AsyncGenerator<T[]> {
  const size = typeof options === 'number' ? options : options.size;
  const includePartial = typeof options === 'number' ? true : (options.includePartial ?? true);

  let buffer: T[] = [];

  for await (const value of source) {
    buffer.push(value);
    if (buffer.length >= size) {
      yield buffer;
      buffer = [];
    }
  }

  if (buffer.length > 0 && includePartial) {
    yield buffer;
  }
}

/**
 * Buffer values and emit when buffer is full or timeout occurs
 */
export async function* buffer<T>(
  source: AsyncIterableInput<T>,
  size: number,
  timeoutMs?: number
): AsyncGenerator<T[]> {
  let buf: T[] = [];
  let lastEmit = Date.now();

  for await (const value of source) {
    buf.push(value);

    const shouldEmit = buf.length >= size || (timeoutMs && Date.now() - lastEmit >= timeoutMs);

    if (shouldEmit && buf.length > 0) {
      yield buf;
      buf = [];
      lastEmit = Date.now();
    }
  }

  if (buf.length > 0) {
    yield buf;
  }
}

/**
 * Add delay between emissions
 */
export async function* delay<T>(source: AsyncIterableInput<T>, ms: number): AsyncGenerator<T> {
  for await (const value of source) {
    await new Promise((resolve) => setTimeout(resolve, ms));
    yield value;
  }
}

/**
 * Throttle emissions to at most one per interval
 */
export async function* throttle<T>(source: AsyncIterableInput<T>, ms: number): AsyncGenerator<T> {
  let lastEmit = 0;

  for await (const value of source) {
    const now = Date.now();
    if (now - lastEmit >= ms) {
      lastEmit = now;
      yield value;
    }
  }
}

/**
 * Debounce: emit only after silence period
 */
export async function* debounce<T>(source: AsyncIterableInput<T>, ms: number): AsyncGenerator<T> {
  let lastValue: T | undefined;
  let hasValue = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const pending: T[] = [];
  let resolve: ((value: IteratorResult<T>) => void) | null = null;
  let done = false;

  const emit = () => {
    if (hasValue && lastValue !== undefined) {
      if (resolve) {
        resolve({ value: lastValue, done: false });
        resolve = null;
      } else {
        pending.push(lastValue);
      }
      hasValue = false;
    }
  };

  (async () => {
    for await (const value of source) {
      lastValue = value;
      hasValue = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(emit, ms);
    }
    // Final emission
    if (timer) clearTimeout(timer);
    emit();
    done = true;
    if (resolve) {
      resolve({ value: undefined as T, done: true });
    }
  })();

  while (true) {
    if (pending.length > 0) {
      yield pending.shift()!;
    } else if (done) {
      return;
    } else {
      const result = await new Promise<IteratorResult<T>>((res) => {
        resolve = res;
      });
      if (result.done) return;
      yield result.value;
    }
  }
}

/**
 * Remove consecutive duplicates
 */
export async function* distinct<T>(
  source: AsyncIterableInput<T>,
  equals?: (a: T, b: T) => boolean
): AsyncGenerator<T> {
  let previous: T | undefined;
  let hasPrevious = false;
  const eq = equals ?? ((a, b) => a === b);

  for await (const value of source) {
    if (!hasPrevious || !eq(previous!, value)) {
      yield value;
      previous = value;
      hasPrevious = true;
    }
  }
}

/**
 * Remove all duplicates using a Set
 */
export async function* unique<T, K = T>(
  source: AsyncIterableInput<T>,
  keyFn?: (value: T) => K
): AsyncGenerator<T> {
  const seen = new Set<K | T>();

  for await (const value of source) {
    const key = keyFn ? keyFn(value) : value;
    if (!seen.has(key)) {
      seen.add(key);
      yield value;
    }
  }
}

/**
 * Tap into stream without modifying it
 */
export async function* tap<T>(
  source: AsyncIterableInput<T>,
  fn: (value: T, index: number) => void | Promise<void>
): AsyncGenerator<T> {
  let index = 0;
  for await (const value of source) {
    await fn(value, index++);
    yield value;
  }
}

/**
 * Scan/accumulate with intermediate results
 */
export async function* scan<T, R>(
  source: AsyncIterableInput<T>,
  fn: (acc: R, value: T, index: number) => R | Promise<R>,
  initial: R
): AsyncGenerator<R> {
  let acc = initial;
  let index = 0;
  for await (const value of source) {
    acc = await fn(acc, value, index++);
    yield acc;
  }
}

/**
 * Zip multiple streams together
 */
export async function* zip<T extends unknown[]>(
  ...sources: { [K in keyof T]: AsyncIterableInput<T[K]> }
): AsyncGenerator<T> {
  const iterators = sources.map((s) => (s as AsyncIterable<unknown>)[Symbol.asyncIterator]());

  try {
    while (true) {
      const results = await Promise.all(iterators.map((it) => it.next()));

      if (results.some((r) => r.done)) {
        return;
      }

      yield results.map((r) => r.value) as T;
    }
  } finally {
    await Promise.all(iterators.map((it) => it.return?.()));
  }
}

/**
 * Concatenate multiple streams
 */
export async function* concat<T>(...sources: AsyncIterableInput<T>[]): AsyncGenerator<T> {
  for (const source of sources) {
    for await (const value of source) {
      yield value;
    }
  }
}

/**
 * Merge multiple streams (interleaved)
 */
export async function* merge<T>(...sources: AsyncIterableInput<T>[]): AsyncGenerator<T> {
  const pending: Promise<{ value: T; index: number; done: boolean }>[] = [];
  const iterators = sources.map((s) => (s as AsyncIterable<T>)[Symbol.asyncIterator]());
  const active = new Set(iterators.keys());

  const getNext = async (index: number): Promise<{ value: T; index: number; done: boolean }> => {
    const result = await iterators[index].next();
    return { value: result.value, index, done: result.done ?? false };
  };

  // Start all iterators
  for (let i = 0; i < iterators.length; i++) {
    pending.push(getNext(i));
  }

  try {
    while (active.size > 0) {
      const result = await Promise.race(pending.filter((_, i) => active.has(i)));

      if (result.done) {
        active.delete(result.index);
        // Replace with a never-resolving promise
        pending[result.index] = new Promise(() => {});
      } else {
        yield result.value;
        pending[result.index] = getNext(result.index);
      }
    }
  } finally {
    await Promise.all(iterators.map((it) => it.return?.()));
  }
}

// ============================================
// Stream Consumers
// ============================================

/**
 * Collect all values into an array
 */
export async function collect<T>(source: AsyncIterableInput<T>): Promise<T[]> {
  const result: T[] = [];
  for await (const value of source) {
    result.push(value);
  }
  return result;
}

/**
 * Reduce stream to a single value
 */
export async function reduce<T, R>(
  source: AsyncIterableInput<T>,
  fn: (acc: R, value: T, index: number) => R | Promise<R>,
  initial: R
): Promise<R> {
  let acc = initial;
  let index = 0;
  for await (const value of source) {
    acc = await fn(acc, value, index++);
  }
  return acc;
}

/**
 * Get first value from stream
 */
export async function first<T>(source: AsyncIterableInput<T>): Promise<T | undefined> {
  for await (const value of source) {
    return value;
  }
  return undefined;
}

/**
 * Get last value from stream
 */
export async function last<T>(source: AsyncIterableInput<T>): Promise<T | undefined> {
  let lastValue: T | undefined;
  for await (const value of source) {
    lastValue = value;
  }
  return lastValue;
}

/**
 * Count values in stream
 */
export async function count<T>(source: AsyncIterableInput<T>): Promise<number> {
  let n = 0;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  for await (const _value of source) {
    n++;
  }
  return n;
}

/**
 * Check if any value matches predicate
 */
export async function some<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): Promise<boolean> {
  let index = 0;
  for await (const value of source) {
    if (await predicate(value, index++)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if all values match predicate
 */
export async function every<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): Promise<boolean> {
  let index = 0;
  for await (const value of source) {
    if (!(await predicate(value, index++))) {
      return false;
    }
  }
  return true;
}

/**
 * Find first value matching predicate
 */
export async function find<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): Promise<T | undefined> {
  let index = 0;
  for await (const value of source) {
    if (await predicate(value, index++)) {
      return value;
    }
  }
  return undefined;
}

/**
 * Find index of first value matching predicate
 */
export async function findIndex<T>(
  source: AsyncIterableInput<T>,
  predicate: (value: T, index: number) => boolean | Promise<boolean>
): Promise<number> {
  let index = 0;
  for await (const value of source) {
    if (await predicate(value, index)) {
      return index;
    }
    index++;
  }
  return -1;
}

/**
 * Iterate over stream with callback
 */
export async function forEach<T>(
  source: AsyncIterableInput<T>,
  fn: (value: T, index: number) => void | Promise<void>
): Promise<void> {
  let index = 0;
  for await (const value of source) {
    await fn(value, index++);
  }
}

/**
 * Join values into a string
 */
export async function join<T>(
  source: AsyncIterableInput<T>,
  separator: string = ','
): Promise<string> {
  const values = await collect(source);
  return values.join(separator);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Check if value is async iterable
 */
export function isAsyncIterable<T>(value: unknown): value is AsyncIterable<T> {
  return value != null && typeof (value as AsyncIterable<T>)[Symbol.asyncIterator] === 'function';
}

/**
 * Check if value is iterable
 */
export function isIterable<T>(value: unknown): value is Iterable<T> {
  return value != null && typeof (value as Iterable<T>)[Symbol.iterator] === 'function';
}

/**
 * Convert any iterable to async iterable
 */
export async function* toAsyncIterable<T>(source: AsyncIterableInput<T>): AsyncGenerator<T> {
  for await (const value of source) {
    yield value;
  }
}

/**
 * Create a tee (duplicate) of a stream
 */
export function tee<T>(source: AsyncIterable<T>, count: number = 2): AsyncGenerator<T>[] {
  const buffers: T[][] = Array.from({ length: count }, () => []);
  const resolvers: Array<(() => void) | null> = Array(count).fill(null);
  let sourceExhausted = false;
  let sourceError: Error | null = null;
  const iterator = source[Symbol.asyncIterator]();

  const pullFromSource = async () => {
    try {
      const result = await iterator.next();
      if (result.done) {
        sourceExhausted = true;
      } else {
        for (const buffer of buffers) {
          buffer.push(result.value);
        }
      }
    } catch (error) {
      sourceError = error as Error;
    }

    // Notify all waiters
    for (let i = 0; i < resolvers.length; i++) {
      const resolve = resolvers[i];
      if (resolve) {
        resolvers[i] = null;
        resolve();
      }
    }
  };

  const createBranch = (index: number): AsyncGenerator<T> => {
    return {
      async next(): Promise<IteratorResult<T>> {
        if (sourceError) throw sourceError;

        if (buffers[index].length > 0) {
          return { value: buffers[index].shift()!, done: false };
        }

        if (sourceExhausted) {
          return { value: undefined as T, done: true };
        }

        // Wait for more data
        await new Promise<void>((resolve) => {
          resolvers[index] = resolve;
        });
        pullFromSource();

        if (sourceError) throw sourceError;

        if (buffers[index].length > 0) {
          return { value: buffers[index].shift()!, done: false };
        }

        return { value: undefined as T, done: true };
      },
      async return(): Promise<IteratorResult<T>> {
        return { value: undefined as T, done: true };
      },
      async throw(error: Error): Promise<IteratorResult<T>> {
        throw error;
      },
      [Symbol.asyncIterator]() {
        return this;
      },
    };
  };

  // Start pulling from source
  pullFromSource();

  return Array.from({ length: count }, (_, i) => createBranch(i));
}

/**
 * Create a pipeline of transformations
 */
export function pipeline<T, R>(
  source: AsyncIterableInput<T>,
  ...transformers: Array<(input: AsyncIterable<unknown>) => AsyncIterable<unknown>>
): AsyncIterable<R> {
  let current: AsyncIterable<unknown> = toAsyncIterable(source);
  for (const transformer of transformers) {
    current = transformer(current);
  }
  return current as AsyncIterable<R>;
}
