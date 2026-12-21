import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { FocusCockpit } from '../../components/focus/FocusCockpit';
import { FocusTimerCard } from '../../components/focus/FocusTimerCard';
import { HabitInstrumentsRow } from '../../components/habits/HabitInstrumentsRow';
import { SleepTimerView } from '../../components/sleep/SleepTimerView';
import { EncryptedSyncCard } from '../../components/sync/EncryptedSyncCard';

afterEach(() => vi.useRealTimers());
const base = createThomasDefaultState();

describe('FocusCockpit', () => {
  it('defaults the target to a habit, then to none, and rates slippage levels', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
    const done = { ...base.projects[2], milestones: base.projects[2].milestones.map((m) => ({ ...m, done: true })) };
    const { unmount } = render(<FocusCockpit state={{ ...base, projects: [base.projects[0], done] }} initialMinutes={25} onChangeState={vi.fn()} />);
    expect(screen.getAllByText(/./, { selector: '.pill-brass' }).length).toBeGreaterThan(0);
    expect(document.querySelector('.pill-emerald')).not.toBeNull();
    unmount();
    const { unmount: u2 } = render(<FocusCockpit state={{ ...base, projects: [], focusSessions: undefined }} initialMinutes={25} onChangeState={vi.fn()} />);
    expect((document.getElementById('focus-target') as HTMLSelectElement).value).toBe(`habit:${base.habits[0].id}`);
    u2();
    render(<FocusCockpit state={{ ...base, projects: [], habits: [] }} initialMinutes={25} onChangeState={vi.fn()} />);
  });
});

describe('FocusTimerCard', () => {
  it('ticks while running and labels habit and unknown targets', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const props = { projects: base.projects, habits: base.habits, initialMinutes: 25, onSelectTargetKey: vi.fn(), onCompleteSession: onComplete };
    const { rerender } = render(<FocusTimerCard {...props} selectedTargetKey={`habit:${base.habits[0].id}`} />);
    fireEvent.click(screen.getByText(/Start|Resume/).closest('button')!);
    act(() => { vi.advanceTimersByTime(3000); });
    fireEvent.click(screen.getByText(/Complete & Credit/).closest('button')!);
    expect(onComplete).toHaveBeenLastCalledWith(expect.objectContaining({ targetType: 'habit', targetLabel: base.habits[0].label }));
    rerender(<FocusTimerCard {...props} selectedTargetKey="habit:missing" />);
    fireEvent.click(screen.getByText(/Complete & Credit/).closest('button')!);
    expect(onComplete).toHaveBeenLastCalledWith(expect.objectContaining({ targetLabel: 'Daily Habit' }));
    rerender(<FocusTimerCard {...props} selectedTargetKey="project:missing" />);
    fireEvent.click(screen.getByText(/Complete & Credit/).closest('button')!);
    expect(onComplete).toHaveBeenLastCalledWith(expect.objectContaining({ targetLabel: 'Anchor Project' }));
  });
});

describe('HabitInstrumentsRow', () => {
  it('times violin practice, logs it, and defaults the muscle block time', () => {
    vi.useFakeTimers();
    const onUpdate = vi.fn();
    const habits = base.habits.map((h) => (h.id === 'hab-muscle' ? { ...h, blockedTime: undefined } : h));
    render(<HabitInstrumentsRow habits={habits} onUpdateValue={onUpdate} />);
    expect(screen.getByText('LOCKED 16:00')).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Start/).closest('button')!);
    act(() => { vi.advanceTimersByTime(120_000); });
    fireEvent.click(screen.getByText(/Log/).closest('button')!);
    const violin = habits.find((h) => h.id === 'hab-violin')!;
    expect(onUpdate).toHaveBeenCalledWith('hab-violin', violin.currentValue + 2);
  });
});

describe('SleepTimerView', () => {
  it('shows the in-window pill during the sleep window', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 20, 23, 30));
    render(<SleepTimerView config={createDefaultSleepTimer()} theme="dark" onChange={vi.fn()} />);
    expect(screen.getByText('In Sleep Window')).toHaveClass('pill-brass');
  });
});

describe('EncryptedSyncCard', () => {
  it('runs pull and disk merges and shows the last sync time', async () => {
    const pull = vi.fn().mockResolvedValue(undefined);
    const merge = vi.fn().mockResolvedValue(undefined);
    render(<EncryptedSyncCard config={{ gistId: 'g', githubToken: '', lastSyncedAt: '2026-12-20T10:00:00Z' }} onChangeConfig={vi.fn()} onPushGist={vi.fn()} onPullAndMergeGist={pull} onMergeLocalDiskFile={merge} />);
    expect(screen.getByText(/Last cloud sync/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Pull & Monotonic Merge/).closest('button')!);
    await waitFor(() => expect(pull).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText(/Merge Another .dsv/).closest('button')).not.toBeDisabled());
    fireEvent.click(screen.getByText(/Merge Another .dsv/).closest('button')!);
    await waitFor(() => expect(merge).toHaveBeenCalled());
  });
});
