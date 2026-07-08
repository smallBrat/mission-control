import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useClock } from '@/src/hooks/useClock';
import { CLOCK_UPDATE_INTERVAL_MS } from '@/src/constants/app';

describe('useClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-07T14:30:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should_return_a_date_on_initial_render', () => {
    const { result } = renderHook(() => useClock());
    expect(result.current).toBeInstanceOf(Date);
  });

  it('should_advance_by_one_interval_after_update_interval', () => {
    const { result } = renderHook(() => useClock());
    const initial = result.current.getTime();
    act(() => vi.advanceTimersByTime(CLOCK_UPDATE_INTERVAL_MS));
    expect(result.current.getTime()).toBe(initial + CLOCK_UPDATE_INTERVAL_MS);
  });

  it('should_not_advance_before_the_update_interval', () => {
    const { result } = renderHook(() => useClock());
    const initial = result.current.getTime();
    act(() => vi.advanceTimersByTime(CLOCK_UPDATE_INTERVAL_MS - 1));
    expect(result.current.getTime()).toBe(initial);
  });

  it('should_respect_a_custom_interval', () => {
    const customInterval = 5000;
    const { result } = renderHook(() => useClock(customInterval));
    const initial = result.current.getTime();
    act(() => vi.advanceTimersByTime(customInterval));
    expect(result.current.getTime()).toBe(initial + customInterval);
  });

  it('should_clear_the_interval_on_unmount', () => {
    const { result, unmount } = renderHook(() => useClock());
    const timeAtUnmount = result.current.getTime();
    unmount();
    // No further updates should occur after unmount.
    act(() => vi.advanceTimersByTime(CLOCK_UPDATE_INTERVAL_MS * 5));
    expect(result.current.getTime()).toBe(timeAtUnmount);
  });
});
