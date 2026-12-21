import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { CommandDashboard } from '../../components/views/CommandDashboard';
import { GoalProjectCard } from '../../components/views/GoalProjectCard';
import { ProjectTreeCard } from '../../components/views/ProjectTreeCard';
import { QuotasEditorCard } from '../../components/views/QuotasEditorCard';
import { InboxView } from '../../components/views/InboxView';
import { SettingsView } from '../../components/views/SettingsView';
import { exerciseAll } from '../ui/exerciser';
import { deepSweep, submitAll } from './fieldHelpers';
import { fireEvent } from '@testing-library/react';

afterEach(() => vi.useRealTimers());
const s = createThomasDefaultState();
const proj = s.projects[0];
const timed = { ...proj, dailyTimeLimitMinutes: 90, targetLimit: 12, milestones: proj.milestones.map((m, i) => (i === 0 ? { ...m, scheduledTime: '07:30', timeLimitMinutes: 45, frequency: 'weekly' as const } : { ...m, scheduledTime: undefined, timeLimitMinutes: undefined, frequency: undefined })) };

describe('dashboard and goal cards', () => {
  it('CommandDashboard covers active-day and wind-down states and every shortcut', () => {
    const onNavigate = vi.fn(); const onIncrement = vi.fn();
    const busy = { ...s, sleepTimer: undefined, gmailDigest: s.gmailDigest.map((m, i) => ({ ...m, handled: false, priority: i === 0 ? 'urgent' as const : 'normal' as const })), weeklyQuotas: s.weeklyQuotas.map((q, i) => (i === 0 ? { ...q, completedThisWeek: q.targetPerWeek } : q)) };
    const { container, rerender } = render(<CommandDashboard state={busy} onToggleMilestone={vi.fn()} onIncrementQuota={onIncrement} onNavigate={onNavigate} />);
    exerciseAll(container, 2);
    expect(onNavigate.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(['goals', 'scheduler', 'sleep', 'inbox']));
    expect(onIncrement).toHaveBeenCalled();
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 21, 23, 30));
    const calm = { ...s, gmailDigest: s.gmailDigest.map((m) => ({ ...m, handled: true })), sleepTimer: { ...s.sleepTimer!, enabled: true, bedtimeStart: '22:00', bedtimeEnd: '06:00' }, dailySchedule: { ...s.dailySchedule, reviewTimeOfDay: undefined } };
    rerender(<CommandDashboard state={calm} onToggleMilestone={vi.fn()} onIncrementQuota={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getAllByText(/Daily Review 16:00/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Wind-Down Active').length).toBeGreaterThan(0);
    rerender(<CommandDashboard state={{ ...calm, sleepTimer: { ...calm.sleepTimer, enabled: false } }} onToggleMilestone={vi.fn()} onIncrementQuota={vi.fn()} onNavigate={vi.fn()} />);
  });

  it('GoalProjectCard edits and clears milestone timing, frequency and limits', () => {
    const onPatch = vi.fn();
    const { container } = render(<GoalProjectCard proj={timed} onPatchProject={vi.fn()} onToggleMilestone={vi.fn()} onPatchMilestone={onPatch} onDeleteMilestone={vi.fn()} onAddMilestone={vi.fn()} />);
    expect(screen.getByText(/@ 07:30/)).toBeInTheDocument();
    deepSweep(container);
    const edit = screen.getByRole('button', { name: `Edit ${timed.milestones[0].title}` });
    fireEvent.click(edit); fireEvent.click(edit);
    expect(onPatch).toHaveBeenCalledWith(expect.any(String), { timeLimitMinutes: undefined });
    expect(onPatch).toHaveBeenCalledWith(expect.any(String), { scheduledTime: undefined });
    expect(onPatch).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ frequency: expect.any(String) }));
  });

  it('ProjectTreeCard shows schedules, limits and caps, or their absence', () => {
    const { container, rerender } = render(<ProjectTreeCard proj={timed} defaultOpen onToggleMilestone={vi.fn()} />);
    fireEvent.click(screen.getByText('Execution Telemetry & Limits'));
    expect(container.textContent).toMatch(/at 07:30/);
    expect(container.textContent).toMatch(/90 min\/day/);
    rerender(<ProjectTreeCard proj={{ ...timed, dailyTimeLimitMinutes: undefined }} onToggleMilestone={vi.fn()} />);
    expect(container.textContent).toMatch(/No cap/);
  });

  it('QuotasEditorCard toggles its editor and clears optional values', () => {
    const onPatch = vi.fn();
    const quotas = s.weeklyQuotas.map((q) => ({ ...q, scheduledTime: '09:00', maxCap: 30 }));
    const { container } = render(<QuotasEditorCard quotas={quotas} onIncrement={vi.fn()} onPatch={onPatch} />);
    deepSweep(container);
    const toggle = container.querySelectorAll('button')[1];
    fireEvent.click(toggle); fireEvent.click(toggle);
    expect(onPatch).toHaveBeenCalledWith(expect.any(String), { maxCap: undefined });
    expect(onPatch).toHaveBeenCalledWith(expect.any(String), { scheduledTime: undefined });
  });
});

describe('inbox and settings', () => {
  it('InboxView ignores an empty subject', () => {
    const onAdd = vi.fn();
    const { container } = render(<InboxView email="me@x.io" items={s.gmailDigest} onToggleHandled={vi.fn()} onAdd={onAdd} />);
    submitAll(container);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('SettingsView works without a saved Gist configuration', () => {
    const { container } = render(<SettingsView state={{ ...s, gistSync: undefined }} canInstallPwa={false} onTriggerPwaInstall={vi.fn()} onChangeState={vi.fn()} onPushGist={vi.fn()} onPullAndMergeGist={vi.fn()} onMergeLocalDiskFile={vi.fn()} />);
    expect(container.querySelector('input')).toBeTruthy();
  });
});
