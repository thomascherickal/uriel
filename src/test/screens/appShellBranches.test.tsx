import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { props, resetHarness, rhythm } from './appHarness';
import { App } from '../../App';
import type { SupervisorState } from '../../types';

beforeEach(() => resetHarness());
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });
const call = (name: string, fn: string, ...args: unknown[]) => act(() => { void props[name][fn](...args); });
type SetState = (u: SupervisorState | ((s: SupervisorState) => SupervisorState)) => void;
const setState = () => (props.useVaultReload.args as unknown as [SetState])[0];
const flash = () => (props.useVaultReload.args as unknown as [unknown, unknown, unknown, (m: string) => void])[3];

describe('App shell fallbacks', () => {
  it('starts outside tests on a blank state at the setup wizard', () => {
    vi.stubEnv('MODE', 'production');
    render(<App />);
    expect(props.DetailPaneRouter.target).toEqual({ kind: 'wizard' });
  });

  it('accepts plain state values and repairs legacy vaults missing schedule or sleep timer', () => {
    rhythm.value = { showSleepBanner: true, inSleepWindow: false };
    render(<App />);
    const current = props.DetailPaneRouter.state as unknown as SupervisorState;
    act(() => setState()({ ...current, theme: 'light', dailySchedule: undefined, sleepTimer: undefined } as unknown as SupervisorState));
    expect((props.useRhythmTimers.schedule as unknown as { history: unknown[] }).history).toEqual([]);
    call('TopbarActions', 'onToggleTheme');
    expect(document.documentElement.dataset.theme).toBe('dark');
    call('useRhythmTimers', 'onTriggerCheckIn', 'review');
    expect(props.DailyCheckInModal.scheduledTime).toBe('16:00');
    act(() => setState()((s) => ({ ...s, dailySchedule: undefined }) as unknown as SupervisorState));
    call('DailyCheckInModal', 'onComplete', { projects: [], quotas: [], habits: [], summary: '', goalsUpdatedCount: 0 });
    act(() => setState()((s) => ({ ...s, dailySchedule: undefined }) as unknown as SupervisorState));
    call('DetailPaneRouter', 'onRunCheckInNow');
    call('DailyCheckInModal', 'onComplete', { projects: [], quotas: [], habits: [], summary: '', goalsUpdatedCount: 0 });
    act(() => setState()((s) => ({ ...s, dailySchedule: undefined }) as unknown as SupervisorState));
    call('DetailPaneRouter', 'onRunCheckInNow');
    call('DailyCheckInModal', 'onSnooze');
    act(() => setState()((s) => ({ ...s, sleepTimer: undefined })));
    call('SleepReminderBanner', 'onSnooze');
    act(() => setState()((s) => ({ ...s, sleepTimer: undefined })));
    call('SleepReminderBanner', 'onAcknowledge');
    expect((props.DetailPaneRouter.state as unknown as SupervisorState).sleepTimer).toBeTruthy();
  });

  it('uses a set review time and clears only the status message it set', () => {
    vi.useFakeTimers();
    render(<App />);
    act(() => setState()((s) => ({ ...s, dailySchedule: { ...s.dailySchedule!, reviewTimeOfDay: '17:30' } })));
    call('useRhythmTimers', 'onTriggerCheckIn', 'review');
    expect(props.DailyCheckInModal.scheduledTime).toBe('17:30');
    act(() => flash()('first'));
    act(() => { vi.advanceTimersByTime(1000); flash()('second'); });
    act(() => vi.advanceTimersByTime(3500));
    expect(props.ScreenPersistenceBar.statusMessage).toBe('second');
    act(() => vi.advanceTimersByTime(1000));
    expect(props.ScreenPersistenceBar.statusMessage).toBeNull();
  });

  it('keeps favicons in sync with the theme and defaults a cleared review time to 16:00', () => {
    document.head.innerHTML = '<link rel="icon" href="x"><link rel="apple-touch-icon" href="y">';
    render(<App />);
    call('TopbarActions', 'onToggleTheme');
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href).toContain('/icons/icon-light.svg');
    act(() => setState()((s) => ({ ...s, dailySchedule: { ...s.dailySchedule, reviewTimeOfDay: undefined } })));
    call('useRhythmTimers', 'onTriggerCheckIn', 'review');
    expect(props.DailyCheckInModal.scheduledTime).toBe('16:00');
  });

  it('dims the UI only when dimming is enabled inside the sleep window', () => {
    rhythm.value = { showSleepBanner: false, inSleepWindow: true };
    const { container } = render(<App />);
    act(() => setState()((s) => ({ ...s, sleepTimer: { ...s.sleepTimer!, dimUiDuringWindow: true } })));
    expect(container.querySelector('.app-shell')).toHaveClass('sleep-dim-window');
    act(() => setState()((s) => ({ ...s, sleepTimer: { ...s.sleepTimer!, dimUiDuringWindow: false } })));
    expect(container.querySelector('.app-shell')).not.toHaveClass('sleep-dim-window');
  });
});
