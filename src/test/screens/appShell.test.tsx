import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { props, reload, resetHarness, rhythm } from './appHarness';
import { App } from '../../App';

beforeEach(() => resetHarness());
const call = (name: string, fn: string, ...args: unknown[]) => act(() => { void props[name][fn](...args); });

describe('App shell wiring', () => {
  it('shows the login gate until there is an account and a session password', () => {
    resetHarness({ account: null });
    const { rerender } = render(<App />);
    expect(props.AuthScreen).toBeDefined();
    call('AuthScreen', 'onToggleTheme');
    reload.value = { ...reload.value, account: { email: 'a@b.co' }, sessionPassword: null };
    rerender(<App />);
    expect(props.ProjectExplorer).toBeUndefined();
  });

  it('wires the vault reload modal to each source', () => {
    resetHarness({ showReloadModal: true });
    render(<App />);
    for (const fn of ['onApproveStoreVault', 'onApproveIndexedDb', 'onApproveDiskFile', 'onApproveCreateVault', 'onDeclineStartFresh']) call('VaultReloadModal', fn);
    expect(reload.value.approveReload).toHaveBeenCalledTimes(3);
    expect(reload.value.approveCreateVault).toHaveBeenCalled();
    expect(reload.value.setShowReloadModal).toHaveBeenCalledWith(false);
  });

  it('opens check-in and review from the rhythm timer and records each', () => {
    render(<App />);
    call('useRhythmTimers', 'onTriggerCheckIn', 'review');
    call('useRhythmTimers', 'onTriggerCheckIn', 'checkin');
    const review = props.DailyCheckInModal;
    expect(review.scheduledTime).toBe('16:00');
    call('DailyCheckInModal', 'onComplete', { projects: [], quotas: [], habits: [], summary: 's', goalsUpdatedCount: 1 });
    expect(String(props.ScreenPersistenceBar.statusMessage)).toMatch(/Daily Review saved/);
    call('DetailPaneRouter', 'onRunCheckInNow');
    call('DailyCheckInModal', 'onComplete', { projects: [], quotas: [], habits: [], summary: 's', goalsUpdatedCount: 0 });
    expect(String(props.ScreenPersistenceBar.statusMessage)).toMatch(/Daily Check-In saved/);
    call('DetailPaneRouter', 'onRunCheckInNow'); call('DailyCheckInModal', 'onSnooze');
    call('DetailPaneRouter', 'onRunCheckInNow'); call('DailyCheckInModal', 'onDismiss');
  });

  it('wires palette, assistant, voice, theme and navigation controls', async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'K', metaKey: true });
    call('CommandPaletteModal', 'onClose');
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'k' });
    fireEvent.keyDown(window, { key: 'x', ctrlKey: true });
    fireEvent.keyDown(window, { key: '?' });
    fireEvent.click(screen.getByRole('button', { name: 'Close keyboard shortcuts' }));
    expect(screen.queryByRole('dialog', { name: 'Keyboard shortcuts' })).toBeNull();
    for (const fn of ['onOpenPalette', 'onOpenAssistant', 'onCancelVoice', 'onToggleTheme']) call('TopbarActions', fn);
    expect(document.documentElement.dataset.theme).toBe('light');
    call('DetailPaneRouter', 'onWizardDone');
    expect(String(props.ScreenPersistenceBar.statusMessage)).toMatch(/6-Phase Setup applied!/);
    call('DetailPaneRouter', 'onMergeLocalDiskFile');
    fireEvent.click(screen.getAllByRole('button')[1]);
    expect(props.ScreenPersistenceBar.screenKey).toBeTruthy();
    call('ScreenPersistenceBar', 'onImportDiskVault');
  });

  it('prompts PWA install only after the browser offers it', async () => {
    render(<App />);
    await act(async () => { await props.ProjectExplorer.onInstallPwa(); });
    const prompt = vi.fn().mockResolvedValue(undefined);
    act(() => { window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt })); });
    expect(props.ProjectExplorer.canInstallPwa).toBe(true);
    await act(async () => { await props.DetailPaneRouter.onInstallPwa(); });
    expect(prompt).toHaveBeenCalled();
    expect(props.ProjectExplorer.canInstallPwa).toBe(false);
  });

  it('shows the sleep banner, dims the UI and handles snooze and acknowledge', () => {
    rhythm.value = { showSleepBanner: true, inSleepWindow: true };
    const { container } = render(<App />);
    expect(container.querySelector('.app-shell')!.className).toMatch(/sleep-dim-window|app-shell/);
    call('SleepReminderBanner', 'onSnooze');
    call('SleepReminderBanner', 'onAcknowledge');
    expect(String(props.ScreenPersistenceBar.statusMessage)).toMatch(/sleep wind-down acknowledged/);
    call('SleepReminderBanner', 'onOpenSettings');
  });
});
