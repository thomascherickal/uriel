import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { createBlankSupervisorState, createThomasDefaultState } from '../../data/presets';
import { FocusTimerCard } from '../../components/focus/FocusTimerCard';
import { ROLLOVER_CHECK_MS, useDayRollover } from '../../hooks/useDayRollover';
import { useSafeguards } from '../../hooks/useSafeguards';
import { useCountdown } from '../../hooks/useCountdown';
import { useGlobalShortcuts } from '../../hooks/useGlobalShortcuts';
import { ScreenPersistenceBar } from '../../components/ScreenPersistenceBar';

const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());

describe('useCountdown', () => {
  it('ignores a pause while idle', () => {
    const h = renderHook(() => useCountdown(10, vi.fn()));
    act(() => h.result.current.pause());
    expect(h.result.current.running).toBe(false);
  });
});

describe('FocusTimerCard by the clock', () => {
  it('credits a finished sprint and runs the break', () => {
    const base = createThomasDefaultState();
    const done = vi.fn();
    render(<FocusTimerCard projects={base.projects} habits={base.habits} initialMinutes={5} breakMinutes={1} selectedTargetKey={`habit:${base.habits[0].id}`} onSelectTargetKey={vi.fn()} onCompleteSession={done} />);
    fireEvent.click(screen.getByText('Start Focus'));
    tick(1000);
    fireEvent.click(screen.getByText('Pause'));
    fireEvent.click(screen.getByText('Start Focus'));
    vi.setSystemTime(Date.now() + 10 * 60_000);
    tick(600);
    expect(done).toHaveBeenCalledWith(expect.objectContaining({ durationMinutes: 5 }));
    expect(screen.getByRole('status')).toHaveTextContent('Break 00:01:00');
    tick(61_000);
    expect(screen.queryByRole('status')).toBeNull();
    fireEvent.click(screen.getByText('Start Focus'));
    tick(6 * 60_000);
    fireEvent.click(screen.getByText('Skip break'));
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('rollover and safeguards', () => {
  it('resets at midnight, only while active', () => {
    vi.setSystemTime(new Date(2026, 11, 22, 23, 59, 50));
    const state = { ...createBlankSupervisorState(), progressDay: '2026-12-22' };
    const replace = vi.fn((u) => u(state));
    const h = renderHook((active: boolean) => useDayRollover(active, state, replace), { initialProps: false });
    expect(replace).not.toHaveBeenCalled();
    h.rerender(true);
    expect(replace).not.toHaveBeenCalled();
    tick(ROLLOVER_CHECK_MS);
    expect(replace.mock.results[0].value.progressDay).toBe('2026-12-23');
    h.unmount();
  });
  it('resumes autosave when the reload question is asked again', () => {
    const state = createBlankSupervisorState();
    const auth = { ready: true, showReloadModal: false, account: { email: 'a@b.c' } };
    const h = renderHook((a) => useSafeguards({ state, edits: 0, auth: a, replaceState: vi.fn(), onSaved: vi.fn() }), { initialProps: auth });
    act(() => h.result.current.pause());
    expect(h.result.current.paused).toBe(true);
    h.rerender({ ...auth, ready: false, showReloadModal: true });
    expect(h.result.current.paused).toBe(false);
  });
});

describe('undo controls', () => {
  it('undoes by keyboard, but not while typing', () => {
    const undo = vi.fn();
    renderHook(() => useGlobalShortcuts(vi.fn(), vi.fn(), undo));
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    const input = document.body.appendChild(document.createElement('input'));
    fireEvent.keyDown(input, { key: 'z', ctrlKey: true });
    input.remove();
    expect(undo).toHaveBeenCalledTimes(1);
  });
  it('enables the Undo button only when there is something to undo', () => {
    const fns = { onSaveSlice: vi.fn(), onLoadSlice: vi.fn(), onResetSlice: vi.fn(), onExportDiskVault: vi.fn(), onImportDiskVault: vi.fn() };
    const onUndo = vi.fn();
    const bar = (canUndo: boolean) => <ScreenPersistenceBar screenKey="habits" screenLabel="Habits" lastSavedAt={null} statusMessage={null} canUndo={canUndo} onUndo={onUndo} {...fns} />;
    const { rerender } = render(bar(false));
    expect(screen.getByRole('button', { name: /Undo/ })).toBeDisabled();
    rerender(bar(true));
    fireEvent.click(screen.getByRole('button', { name: /Undo/ }));
    expect(onUndo).toHaveBeenCalled();
  });
});
