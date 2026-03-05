import { describe, it, expect, vi } from 'vitest';
import {
  EventEmitter,
  createEventEmitter,
  EventBus,
  createEventBus,
  Subject,
  BehaviorSubject,
  ReplaySubject,
  createSubject,
  createBehaviorSubject,
  createReplaySubject,
  waitForEvent,
} from './events';

// Test event types
interface TestEvents {
  message: string;
  data: { id: number; value: string };
  count: number;
}

describe('Events Utilities', () => {
  describe('EventEmitter', () => {
    it('creates empty emitter', () => {
      const emitter = new EventEmitter<TestEvents>();
      expect(emitter.listenerCount('message')).toBe(0);
    });

    it('subscribes to events with on()', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
    });

    it('unsubscribes with returned function', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler = vi.fn();

      const unsubscribe = emitter.on('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('unsubscribes with off()', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('message', handler);
      emitter.off('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('once() handler called only once', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.once('message', handler);
      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith('first');
    });

    it('supports multiple handlers', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      emitter.emit('message', 'hello');

      expect(handler1).toHaveBeenCalledWith('hello');
      expect(handler2).toHaveBeenCalledWith('hello');
    });

    it('supports typed event data', () => {
      const emitter = new EventEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('data', handler);
      emitter.emit('data', { id: 1, value: 'test' });

      expect(handler).toHaveBeenCalledWith({ id: 1, value: 'test' });
    });

    it('emitAsync waits for handlers', async () => {
      const emitter = new EventEmitter<TestEvents>();
      const results: number[] = [];

      emitter.on('count', async (n) => {
        await new Promise((r) => setTimeout(r, 10));
        results.push(n);
      });

      await emitter.emitAsync('count', 42);

      expect(results).toEqual([42]);
    });

    it('removeAllListeners clears event listeners', () => {
      const emitter = new EventEmitter<TestEvents>();
      emitter.on('message', vi.fn());
      emitter.on('count', vi.fn());

      emitter.removeAllListeners('message');

      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.listenerCount('count')).toBe(1);
    });

    it('removeAllListeners clears all listeners', () => {
      const emitter = new EventEmitter<TestEvents>();
      emitter.on('message', vi.fn());
      emitter.on('count', vi.fn());

      emitter.removeAllListeners();

      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.listenerCount('count')).toBe(0);
    });

    it('listenerCount returns correct count', () => {
      const emitter = new EventEmitter<TestEvents>();
      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());
      emitter.once('message', vi.fn());

      expect(emitter.listenerCount('message')).toBe(3);
    });

    it('eventNames returns events with listeners', () => {
      const emitter = new EventEmitter<TestEvents>();
      emitter.on('message', vi.fn());
      emitter.on('count', vi.fn());

      const names = emitter.eventNames();
      expect(names).toContain('message');
      expect(names).toContain('count');
    });

    it('handles errors with onError callback', () => {
      const onError = vi.fn();
      const emitter = new EventEmitter<TestEvents>({ onError });

      emitter.on('message', () => {
        throw new Error('handler error');
      });

      emitter.emit('message', 'hello');

      expect(onError).toHaveBeenCalled();
      expect(onError.mock.calls[0][0].message).toBe('handler error');
      expect(onError.mock.calls[0][1]).toBe('message');
    });

    it('handles async errors', async () => {
      const onError = vi.fn();
      const emitter = new EventEmitter<TestEvents>({ onError });

      emitter.on('message', async () => {
        throw new Error('async error');
      });

      await emitter.emitAsync('message', 'hello');

      expect(onError).toHaveBeenCalled();
    });

    it('warns on max listeners', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = new EventEmitter<TestEvents>({ maxListeners: 2 });

      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());

      expect(warnSpy).toHaveBeenCalled();
      warnSpy.mockRestore();
    });
  });

  describe('createEventEmitter', () => {
    it('creates an event emitter', () => {
      const emitter = createEventEmitter<TestEvents>();
      expect(emitter).toBeInstanceOf(EventEmitter);
    });
  });

  describe('EventBus', () => {
    it('publishes and subscribes to events', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.on('message', handler);
      bus.publish('message', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
    });

    it('middleware can transform data', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.use((event, data) => {
        if (event === 'message') {
          return (data as string).toUpperCase() as TestEvents[typeof event];
        }
        return data;
      });

      bus.on('message', handler);
      bus.publish('message', 'hello');

      expect(handler).toHaveBeenCalledWith('HELLO');
    });

    it('middleware can block events', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.use((event) => {
        if (event === 'message') return false;
        return true as never;
      });

      bus.on('message', handler);
      const result = bus.publish('message', 'hello');

      expect(result).toBe(false);
      expect(handler).not.toHaveBeenCalled();
    });

    it('once() works', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.once('message', handler);
      bus.publish('message', 'first');
      bus.publish('message', 'second');

      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('off() works', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.on('message', handler);
      bus.off('message', handler);
      bus.publish('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('publishAsync waits for handlers', async () => {
      const bus = new EventBus<TestEvents>();
      const results: string[] = [];

      bus.on('message', async (msg) => {
        await new Promise((r) => setTimeout(r, 10));
        results.push(msg);
      });

      await bus.publishAsync('message', 'hello');

      expect(results).toEqual(['hello']);
    });

    it('clear removes all subscriptions', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      bus.on('message', handler);
      bus.clear();
      bus.publish('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('middleware can be removed', () => {
      const bus = new EventBus<TestEvents>();
      const handler = vi.fn();

      const remove = bus.use(() => false);
      remove();

      bus.on('message', handler);
      bus.publish('message', 'hello');

      expect(handler).toHaveBeenCalled();
    });
  });

  describe('createEventBus', () => {
    it('creates an event bus', () => {
      const bus = createEventBus<TestEvents>();
      expect(bus).toBeInstanceOf(EventBus);
    });
  });

  describe('Subject', () => {
    it('emits values to subscribers', () => {
      const subject = new Subject<number>();
      const handler = vi.fn();

      subject.subscribe(handler);
      subject.next(42);

      expect(handler).toHaveBeenCalledWith(42);
    });

    it('multiple subscribers receive values', () => {
      const subject = new Subject<number>();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      subject.subscribe(handler1);
      subject.subscribe(handler2);
      subject.next(42);

      expect(handler1).toHaveBeenCalledWith(42);
      expect(handler2).toHaveBeenCalledWith(42);
    });

    it('unsubscribe stops receiving', () => {
      const subject = new Subject<number>();
      const handler = vi.fn();

      const unsubscribe = subject.subscribe(handler);
      unsubscribe();
      subject.next(42);

      expect(handler).not.toHaveBeenCalled();
    });

    it('getValue returns last value', () => {
      const subject = new Subject<number>();
      subject.next(42);

      expect(subject.getValue()).toBe(42);
    });

    it('hasEmitted tracks emission', () => {
      const subject = new Subject<number>();
      expect(subject.hasEmitted()).toBe(false);

      subject.next(42);
      expect(subject.hasEmitted()).toBe(true);
    });

    it('subscriberCount tracks subscribers', () => {
      const subject = new Subject<number>();
      expect(subject.subscriberCount).toBe(0);

      const unsub1 = subject.subscribe(() => {});
      expect(subject.subscriberCount).toBe(1);

      subject.subscribe(() => {});
      expect(subject.subscriberCount).toBe(2);

      unsub1();
      expect(subject.subscriberCount).toBe(1);
    });
  });

  describe('BehaviorSubject', () => {
    it('has initial value', () => {
      const subject = new BehaviorSubject<number>(0);
      expect(subject.getValue()).toBe(0);
    });

    it('new subscribers receive current value', () => {
      const subject = new BehaviorSubject<number>(42);
      const handler = vi.fn();

      subject.subscribe(handler);

      expect(handler).toHaveBeenCalledWith(42);
    });

    it('subscribers receive updates', () => {
      const subject = new BehaviorSubject<number>(0);
      const handler = vi.fn();

      subject.subscribe(handler);
      subject.next(42);

      expect(handler).toHaveBeenCalledTimes(2);
      expect(handler).toHaveBeenLastCalledWith(42);
    });

    it('getValue returns current value', () => {
      const subject = new BehaviorSubject<number>(0);
      subject.next(42);

      expect(subject.getValue()).toBe(42);
    });
  });

  describe('ReplaySubject', () => {
    it('new subscribers receive buffered values', () => {
      const subject = new ReplaySubject<number>();
      subject.next(1);
      subject.next(2);
      subject.next(3);

      const handler = vi.fn();
      subject.subscribe(handler);

      expect(handler).toHaveBeenCalledTimes(3);
      expect(handler).toHaveBeenNthCalledWith(1, 1);
      expect(handler).toHaveBeenNthCalledWith(2, 2);
      expect(handler).toHaveBeenNthCalledWith(3, 3);
    });

    it('respects buffer size', () => {
      const subject = new ReplaySubject<number>(2);
      subject.next(1);
      subject.next(2);
      subject.next(3);

      const handler = vi.fn();
      subject.subscribe(handler);

      expect(handler).toHaveBeenCalledTimes(2);
      expect(handler).toHaveBeenNthCalledWith(1, 2);
      expect(handler).toHaveBeenNthCalledWith(2, 3);
    });

    it('getBuffer returns buffered values', () => {
      const subject = new ReplaySubject<number>(2);
      subject.next(1);
      subject.next(2);
      subject.next(3);

      expect(subject.getBuffer()).toEqual([2, 3]);
    });

    it('clearBuffer empties buffer', () => {
      const subject = new ReplaySubject<number>();
      subject.next(1);
      subject.next(2);

      subject.clearBuffer();

      expect(subject.getBuffer()).toEqual([]);
    });

    it('continues to emit after subscription', () => {
      const subject = new ReplaySubject<number>();
      subject.next(1);

      const handler = vi.fn();
      subject.subscribe(handler);

      subject.next(2);

      expect(handler).toHaveBeenCalledTimes(2);
    });
  });

  describe('Factory Functions', () => {
    it('createSubject creates Subject', () => {
      const subject = createSubject<number>();
      expect(subject).toBeInstanceOf(Subject);
    });

    it('createBehaviorSubject creates BehaviorSubject', () => {
      const subject = createBehaviorSubject(0);
      expect(subject).toBeInstanceOf(BehaviorSubject);
    });

    it('createReplaySubject creates ReplaySubject', () => {
      const subject = createReplaySubject<number>();
      expect(subject).toBeInstanceOf(ReplaySubject);
    });
  });

  describe('waitForEvent', () => {
    it('resolves when event is emitted', async () => {
      const emitter = new EventEmitter<TestEvents>();

      const promise = waitForEvent(emitter, 'message');
      emitter.emit('message', 'hello');

      await expect(promise).resolves.toBe('hello');
    });

    it('rejects on timeout', async () => {
      vi.useFakeTimers();

      const emitter = new EventEmitter<TestEvents>();
      const promise = waitForEvent(emitter, 'message', 100);

      vi.advanceTimersByTime(150);

      await expect(promise).rejects.toThrow('Timeout');

      vi.useRealTimers();
    });

    it('clears timeout when event received', async () => {
      vi.useFakeTimers();

      const emitter = new EventEmitter<TestEvents>();
      const promise = waitForEvent(emitter, 'message', 100);

      vi.advanceTimersByTime(50);
      emitter.emit('message', 'hello');

      await expect(promise).resolves.toBe('hello');

      vi.useRealTimers();
    });
  });
});
