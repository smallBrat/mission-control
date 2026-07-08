import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useToast } from '@/src/hooks/useToast';
import { TOAST_DURATION_MS } from '@/src/constants/app';

describe('useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should_start_with_no_toast_message', () => {
    const { result } = renderHook(() => useToast());
    expect(result.current.toastMessage).toBeNull();
  });

  it('should_show_the_message_when_showToast_is_called', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('Connection established'));
    expect(result.current.toastMessage).toBe('Connection established');
  });

  it('should_clear_the_message_when_dismissToast_is_called', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('Hello'));
    act(() => result.current.dismissToast());
    expect(result.current.toastMessage).toBeNull();
  });

  it('should_auto_dismiss_after_toast_duration', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('Auto dismiss'));
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(result.current.toastMessage).toBeNull();
  });

  it('should_not_auto_dismiss_before_toast_duration', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('Still here'));
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    expect(result.current.toastMessage).toBe('Still here');
  });

  it('should_keep_only_the_latest_message_when_shown_rapidly', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('first'));
    act(() => result.current.showToast('second'));
    expect(result.current.toastMessage).toBe('second');
  });

  it('should_reset_the_auto_dismiss_timer_on_repeated_calls', () => {
    const { result } = renderHook(() => useToast());
    act(() => result.current.showToast('first'));
    // Advance most of the duration, then show a new message: the timer must
    // restart so the second message survives the remaining window.
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    act(() => result.current.showToast('second'));
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    expect(result.current.toastMessage).toBe('second');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.toastMessage).toBeNull();
  });

  it('should_clear_pending_timer_on_unmount_without_state_updates', () => {
    const { result, unmount } = renderHook(() => useToast());
    act(() => result.current.showToast('unmount me'));
    unmount();
    // The effect cleanup clears the pending timeout; advancing time must not
    // throw or attempt a state update on the unmounted component.
    expect(() => act(() => vi.advanceTimersByTime(TOAST_DURATION_MS))).not.toThrow();
  });
});
