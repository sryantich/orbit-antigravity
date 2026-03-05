import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useRef } from 'react';
import { useOnClickOutside } from './useOnClickOutside';

function createWrapper() {
  const container = document.createElement('div');
  const inside = document.createElement('button');
  const outside = document.createElement('button');

  container.appendChild(inside);
  document.body.appendChild(container);
  document.body.appendChild(outside);

  return { container, inside, outside };
}

describe('useOnClickOutside', () => {
  it('calls handler when clicking outside', () => {
    const handler = vi.fn();
    const { container, outside } = createWrapper();

    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler);
      return ref;
    });

    expect(result.current.current).toBe(container);

    const event = new MouseEvent('mousedown', { bubbles: true });
    outside.dispatchEvent(event);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not call handler when clicking inside', () => {
    const handler = vi.fn();
    const { container, inside } = createWrapper();

    renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler);
      return ref;
    });

    const event = new MouseEvent('mousedown', { bubbles: true });
    inside.dispatchEvent(event);

    expect(handler).not.toHaveBeenCalled();
  });

  it('does not call handler when clicking the container itself', () => {
    const handler = vi.fn();
    const { container } = createWrapper();

    renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler);
      return ref;
    });

    const event = new MouseEvent('mousedown', { bubbles: true });
    container.dispatchEvent(event);

    expect(handler).not.toHaveBeenCalled();
  });

  it('respects enabled flag', () => {
    const handler = vi.fn();
    const { container, outside } = createWrapper();

    renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler, false);
      return ref;
    });

    const event = new MouseEvent('mousedown', { bubbles: true });
    outside.dispatchEvent(event);

    expect(handler).not.toHaveBeenCalled();
  });

  it('handles touch events', () => {
    const handler = vi.fn();
    const { container, outside } = createWrapper();

    renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler);
      return ref;
    });

    const event = new TouchEvent('touchstart', { bubbles: true });
    outside.dispatchEvent(event);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('cleans up on unmount', () => {
    const handler = vi.fn();
    const { container, outside } = createWrapper();

    const { unmount } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(container);
      useOnClickOutside(ref, handler);
      return ref;
    });

    unmount();

    const event = new MouseEvent('mousedown', { bubbles: true });
    outside.dispatchEvent(event);

    expect(handler).not.toHaveBeenCalled();
  });
});
