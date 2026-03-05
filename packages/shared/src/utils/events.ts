/**
 * Event emitter utilities for pub-sub patterns
 */

// ============================================
// Types
// ============================================

export type EventHandler<T = unknown> = (data: T) => void | Promise<void>;
export type UnsubscribeFn = () => void;

export interface EventEmitterOptions {
  maxListeners?: number;
  onError?: (error: Error, event: string) => void;
}

// ============================================
// Event Emitter
// ============================================

/**
 * Simple typed event emitter
 */
export class EventEmitter<Events extends Record<string, unknown> = Record<string, unknown>> {
  private listeners = new Map<keyof Events, Set<EventHandler<unknown>>>();
  private onceListeners = new Map<keyof Events, Set<EventHandler<unknown>>>();
  private maxListeners: number;
  private onError?: (error: Error, event: string) => void;

  constructor(options: EventEmitterOptions = {}) {
    this.maxListeners = options.maxListeners ?? Infinity;
    this.onError = options.onError;
  }

  /**
   * Subscribe to an event
   */
  on<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): UnsubscribeFn {
    let handlers = this.listeners.get(event);
    if (!handlers) {
      handlers = new Set();
      this.listeners.set(event, handlers);
    }

    if (handlers.size >= this.maxListeners) {
      console.warn(
        `EventEmitter: Max listeners (${this.maxListeners}) reached for event "${String(event)}"`
      );
    }

    handlers.add(handler as EventHandler<unknown>);

    return () => {
      handlers?.delete(handler as EventHandler<unknown>);
      if (handlers?.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  /**
   * Subscribe to an event once
   */
  once<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): UnsubscribeFn {
    let handlers = this.onceListeners.get(event);
    if (!handlers) {
      handlers = new Set();
      this.onceListeners.set(event, handlers);
    }

    handlers.add(handler as EventHandler<unknown>);

    return () => {
      handlers?.delete(handler as EventHandler<unknown>);
      if (handlers?.size === 0) {
        this.onceListeners.delete(event);
      }
    };
  }

  /**
   * Unsubscribe from an event
   */
  off<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): void {
    this.listeners.get(event)?.delete(handler as EventHandler<unknown>);
    this.onceListeners.get(event)?.delete(handler as EventHandler<unknown>);
  }

  /**
   * Emit an event
   */
  emit<K extends keyof Events>(event: K, data: Events[K]): void {
    // Call regular listeners
    const handlers = this.listeners.get(event);
    if (handlers) {
      for (const handler of handlers) {
        this.invokeHandler(handler, data, event);
      }
    }

    // Call once listeners and remove them
    const onceHandlers = this.onceListeners.get(event);
    if (onceHandlers) {
      for (const handler of onceHandlers) {
        this.invokeHandler(handler, data, event);
      }
      this.onceListeners.delete(event);
    }
  }

  /**
   * Emit an event and wait for all handlers
   */
  async emitAsync<K extends keyof Events>(event: K, data: Events[K]): Promise<void> {
    const promises: Promise<void>[] = [];

    // Call regular listeners
    const handlers = this.listeners.get(event);
    if (handlers) {
      for (const handler of handlers) {
        promises.push(this.invokeHandlerAsync(handler, data, event));
      }
    }

    // Call once listeners and remove them
    const onceHandlers = this.onceListeners.get(event);
    if (onceHandlers) {
      for (const handler of onceHandlers) {
        promises.push(this.invokeHandlerAsync(handler, data, event));
      }
      this.onceListeners.delete(event);
    }

    await Promise.all(promises);
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners<K extends keyof Events>(event?: K): void {
    if (event) {
      this.listeners.delete(event);
      this.onceListeners.delete(event);
    } else {
      this.listeners.clear();
      this.onceListeners.clear();
    }
  }

  /**
   * Get listener count for an event
   */
  listenerCount<K extends keyof Events>(event: K): number {
    const regular = this.listeners.get(event)?.size ?? 0;
    const once = this.onceListeners.get(event)?.size ?? 0;
    return regular + once;
  }

  /**
   * Get all event names with listeners
   */
  eventNames(): (keyof Events)[] {
    const names = new Set<keyof Events>();
    for (const key of this.listeners.keys()) {
      names.add(key);
    }
    for (const key of this.onceListeners.keys()) {
      names.add(key);
    }
    return Array.from(names);
  }

  private invokeHandler<T>(handler: EventHandler<T>, data: T, event: keyof Events): void {
    try {
      const result = handler(data);
      if (result instanceof Promise) {
        result.catch((error) => this.handleError(error, event));
      }
    } catch (error) {
      this.handleError(error, event);
    }
  }

  private async invokeHandlerAsync<T>(
    handler: EventHandler<T>,
    data: T,
    event: keyof Events
  ): Promise<void> {
    try {
      await handler(data);
    } catch (error) {
      this.handleError(error, event);
    }
  }

  private handleError(error: unknown, event: keyof Events): void {
    const err = error instanceof Error ? error : new Error(String(error));
    if (this.onError) {
      this.onError(err, String(event));
    } else {
      console.error(`EventEmitter error in "${String(event)}":`, err);
    }
  }
}

/**
 * Create a new event emitter
 */
export function createEventEmitter<Events extends Record<string, unknown>>(
  options?: EventEmitterOptions
): EventEmitter<Events> {
  return new EventEmitter<Events>(options);
}

// ============================================
// Typed Event Bus
// ============================================

/**
 * Global event bus for application-wide events
 */
export class EventBus<Events extends Record<string, unknown>> {
  private emitter: EventEmitter<Events>;
  private middleware: Array<
    <K extends keyof Events>(event: K, data: Events[K]) => Events[K] | false
  > = [];

  constructor(options?: EventEmitterOptions) {
    this.emitter = new EventEmitter<Events>(options);
  }

  /**
   * Add middleware to transform or filter events
   */
  use<K extends keyof Events>(fn: (event: K, data: Events[K]) => Events[K] | false): UnsubscribeFn {
    this.middleware.push(fn as never);
    return () => {
      const index = this.middleware.indexOf(fn as never);
      if (index >= 0) {
        this.middleware.splice(index, 1);
      }
    };
  }

  /**
   * Subscribe to an event
   */
  on<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): UnsubscribeFn {
    return this.emitter.on(event, handler);
  }

  /**
   * Subscribe to an event once
   */
  once<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): UnsubscribeFn {
    return this.emitter.once(event, handler);
  }

  /**
   * Unsubscribe from an event
   */
  off<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): void {
    this.emitter.off(event, handler);
  }

  /**
   * Publish an event
   */
  publish<K extends keyof Events>(event: K, data: Events[K]): boolean {
    let processedData: Events[K] | false = data;

    for (const fn of this.middleware) {
      processedData = fn(event, processedData as Events[K]);
      if (processedData === false) {
        return false;
      }
    }

    this.emitter.emit(event, processedData as Events[K]);
    return true;
  }

  /**
   * Publish an event and wait for handlers
   */
  async publishAsync<K extends keyof Events>(event: K, data: Events[K]): Promise<boolean> {
    let processedData: Events[K] | false = data;

    for (const fn of this.middleware) {
      processedData = fn(event, processedData as Events[K]);
      if (processedData === false) {
        return false;
      }
    }

    await this.emitter.emitAsync(event, processedData as Events[K]);
    return true;
  }

  /**
   * Clear all subscriptions
   */
  clear(): void {
    this.emitter.removeAllListeners();
  }
}

/**
 * Create a new event bus
 */
export function createEventBus<Events extends Record<string, unknown>>(
  options?: EventEmitterOptions
): EventBus<Events> {
  return new EventBus<Events>(options);
}

// ============================================
// Subject (Observable-like)
// ============================================

/**
 * Subject for reactive patterns
 */
export class Subject<T> {
  private subscribers = new Set<EventHandler<T>>();
  private lastValue?: T;
  private hasValue = false;

  /**
   * Subscribe to value changes
   */
  subscribe(handler: EventHandler<T>): UnsubscribeFn {
    this.subscribers.add(handler);
    return () => {
      this.subscribers.delete(handler);
    };
  }

  /**
   * Emit a new value
   */
  next(value: T): void {
    this.lastValue = value;
    this.hasValue = true;
    for (const handler of this.subscribers) {
      try {
        handler(value);
      } catch (error) {
        console.error('Subject handler error:', error);
      }
    }
  }

  /**
   * Get current value (if any)
   */
  getValue(): T | undefined {
    return this.lastValue;
  }

  /**
   * Check if has emitted a value
   */
  hasEmitted(): boolean {
    return this.hasValue;
  }

  /**
   * Get subscriber count
   */
  get subscriberCount(): number {
    return this.subscribers.size;
  }
}

/**
 * BehaviorSubject that replays last value to new subscribers
 */
export class BehaviorSubject<T> {
  private subject = new Subject<T>();
  private currentValue: T;

  constructor(initialValue: T) {
    this.currentValue = initialValue;
  }

  /**
   * Subscribe to value changes (immediately receives current value)
   */
  subscribe(handler: EventHandler<T>): UnsubscribeFn {
    // Immediately call with current value
    handler(this.currentValue);
    return this.subject.subscribe(handler);
  }

  /**
   * Emit a new value
   */
  next(value: T): void {
    this.currentValue = value;
    this.subject.next(value);
  }

  /**
   * Get current value
   */
  getValue(): T {
    return this.currentValue;
  }

  /**
   * Get subscriber count
   */
  get subscriberCount(): number {
    return this.subject.subscriberCount;
  }
}

/**
 * ReplaySubject that replays N last values to new subscribers
 */
export class ReplaySubject<T> {
  private subject = new Subject<T>();
  private buffer: T[] = [];
  private bufferSize: number;

  constructor(bufferSize: number = Infinity) {
    this.bufferSize = bufferSize;
  }

  /**
   * Subscribe to value changes (receives buffered values first)
   */
  subscribe(handler: EventHandler<T>): UnsubscribeFn {
    // Replay buffered values
    for (const value of this.buffer) {
      handler(value);
    }
    return this.subject.subscribe(handler);
  }

  /**
   * Emit a new value
   */
  next(value: T): void {
    this.buffer.push(value);
    if (this.buffer.length > this.bufferSize) {
      this.buffer.shift();
    }
    this.subject.next(value);
  }

  /**
   * Get buffered values
   */
  getBuffer(): T[] {
    return [...this.buffer];
  }

  /**
   * Clear buffer
   */
  clearBuffer(): void {
    this.buffer = [];
  }

  /**
   * Get subscriber count
   */
  get subscriberCount(): number {
    return this.subject.subscriberCount;
  }
}

// ============================================
// Factory Functions
// ============================================

/**
 * Create a new Subject
 */
export function createSubject<T>(): Subject<T> {
  return new Subject<T>();
}

/**
 * Create a new BehaviorSubject
 */
export function createBehaviorSubject<T>(initialValue: T): BehaviorSubject<T> {
  return new BehaviorSubject<T>(initialValue);
}

/**
 * Create a new ReplaySubject
 */
export function createReplaySubject<T>(bufferSize?: number): ReplaySubject<T> {
  return new ReplaySubject<T>(bufferSize);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Wait for an event to be emitted
 */
export function waitForEvent<Events extends Record<string, unknown>, K extends keyof Events>(
  emitter: EventEmitter<Events>,
  event: K,
  timeout?: number
): Promise<Events[K]> {
  return new Promise((resolve, reject) => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = emitter.once(event, (data) => {
      if (timeoutId) clearTimeout(timeoutId);
      resolve(data);
    });

    if (timeout) {
      timeoutId = setTimeout(() => {
        unsubscribe();
        reject(new Error(`Timeout waiting for event "${String(event)}"`));
      }, timeout);
    }
  });
}

/**
 * Create an async iterator from an event emitter
 */
export async function* eventIterator<
  Events extends Record<string, unknown>,
  K extends keyof Events,
>(emitter: EventEmitter<Events>, event: K): AsyncGenerator<Events[K], void, unknown> {
  const queue: Events[K][] = [];
  let resolve: ((value: Events[K]) => void) | null = null;
  const done = false;

  const unsubscribe = emitter.on(event, (data) => {
    if (resolve) {
      resolve(data);
      resolve = null;
    } else {
      queue.push(data);
    }
  });

  try {
    while (!done) {
      if (queue.length > 0) {
        yield queue.shift()!;
      } else {
        yield await new Promise<Events[K]>((r) => {
          resolve = r;
        });
      }
    }
  } finally {
    unsubscribe();
  }
}
