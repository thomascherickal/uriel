import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createThomasDefaultState } from '../../data/presets';
import { useRhythmTimers } from '../../hooks/useRhythmTimers';
import { useAssistantAndVoice } from '../../hooks/useAssistantAndVoice';

const at = (h: number) => new Date(2026, 0, 5, h, 0, 5);

describe('useRhythmTimers', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('does nothing while inactive', () => {
    const s = createThomasDefaultState();
    const cb = vi.fn();
    const { result } = renderHook(() => useRhythmTimers({
      active: false, schedule: s.dailySchedule, sleepTimer: s.sleepTimer!, onTriggerCheckIn: cb }));
    expect(cb).not.toHaveBeenCalled();
    expect(result.current.showSleepBanner).toBe(false);
  });

  it('stays quiet between check-in and review times', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 0, 0));
    const s = createThomasDefaultState();
    const cb = vi.fn();
    renderHook(() => useRhythmTimers({ active: true, schedule: s.dailySchedule, sleepTimer: s.sleepTimer!, onTriggerCheckIn: cb }));
    expect(cb).not.toHaveBeenCalled();
  });

  it('triggers check-in and review with notifications, then cleans up', () => {
    vi.useFakeTimers();
    const notify = vi.fn();
    vi.stubGlobal('Notification', Object.assign(notify, { permission: 'granted' }));
    const s = createThomasDefaultState();
    const cb = vi.fn();
    for (const [hour, mode, notif] of [[10, 'checkin', true], [10, 'checkin', false], [16, 'review', true], [16, 'review', false], [16, 'review', 'set']] as const) {
      vi.setSystemTime(at(hour));
      const done = mode === 'review' ? '2026-01-05' : null;
      const schedule = { ...s.dailySchedule, desktopNotifications: notif === true, reviewTimeOfDay: notif === 'set' ? '16:00' : undefined, lastTriggeredDate: done };
      const { unmount } = renderHook(() => useRhythmTimers({
        active: true, schedule, sleepTimer: s.sleepTimer!, onTriggerCheckIn: cb }));
      expect(cb).toHaveBeenLastCalledWith(mode);
      act(() => { vi.advanceTimersByTime(15_000); });
      unmount();
    }
  });
});

describe('useAssistantAndVoice', () => {
  it('routes voice to execute, confirm and ask paths', () => {
    const state = createThomasDefaultState();
    const args = {
      state, activeScreen: 'command' as const, setState: vi.fn(), setTarget: vi.fn(),
      setFocusMinutes: vi.fn(), saveSlice: vi.fn().mockResolvedValue(undefined), flashStatus: vi.fn(),
    };
    const { result } = renderHook(() => useAssistantAndVoice(args));
    act(() => result.current.handleVoice('what should I do about my week?'));
    expect(result.current.assistantPrompt).toBeTruthy();
    act(() => result.current.closeAssistant());
    expect(result.current.showAssistant).toBe(false);
    act(() => result.current.openAiWith('hello'));
    expect(result.current.assistantPrompt).toBe('hello');
    act(() => result.current.confirmVoice());
    act(() => result.current.handleVoice('go habits'));
    expect(args.setTarget).toHaveBeenCalled();
    act(() => result.current.handleVoice('save'));
    expect(result.current.pendingVoice?.type).toBe('save-vault');
    act(() => result.current.confirmVoice());
    expect(args.saveSlice).toHaveBeenCalledWith('command');
    act(() => result.current.handleVoice('focus 25'));
    act(() => result.current.confirmVoice());
    expect(args.setFocusMinutes).toHaveBeenCalledWith(25);
    act(() => result.current.handleVoice('add milestone Ship it'));
    act(() => result.current.confirmVoice());
    expect(args.flashStatus).toHaveBeenCalled();
  });
});
