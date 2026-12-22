import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCheckInPrompt } from '../../hooks/useCheckInPrompt';

describe('check-in popup', () => {
  afterEach(() => vi.useRealTimers());

  it('stays closed for the day after Close, but can still be opened by hand', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 22, 10, 5) });
    const { result } = renderHook(() => useCheckInPrompt());
    act(() => result.current.close());
    act(() => result.current.trigger('checkin'));
    act(() => result.current.trigger('review'));
    expect(result.current.mode).toBe('checkin');
    act(() => result.current.dismiss());
    act(() => result.current.trigger('checkin'));
    expect(result.current.mode).toBeNull();
    act(() => result.current.trigger('review'));
    expect(result.current.mode).toBe('review');
    act(() => result.current.close());
    act(() => result.current.open('checkin'));
    expect(result.current.mode).toBe('checkin');
    act(() => result.current.close());
    vi.setSystemTime(new Date(2026, 11, 23, 10, 5));
    act(() => result.current.trigger('checkin'));
    expect(result.current.mode).toBe('checkin');
  });

  it('ignores Close when nothing is open', () => {
    const { result } = renderHook(() => useCheckInPrompt());
    act(() => result.current.dismiss());
    expect(result.current.mode).toBeNull();
  });
});
