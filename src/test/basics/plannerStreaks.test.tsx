import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { buildDayPlan } from '../../services/planner';
import { habitHeatmap, habitStreak, weeklyDraft } from '../../services/insights/habitInsights';
import { rolloverState } from '../../services/rollover';
import { PlanTodayCard } from '../../components/planner/PlanTodayCard';
import { StreakCard } from '../../components/habits/StreakCard';
import type { AnchorProject, DailyHabit, SupervisorState } from '../../types';

const now = new Date(2026, 11, 22, 8, 0);
const habit = (id: string, value: number, extra: Partial<DailyHabit> = {}): DailyHabit => ({ id, label: id, category: 'custom', targetValue: 1, currentValue: value, unit: 'x', ...extra });
const project = (id: string, done: boolean): AnchorProject => ({ id, name: id, category: 'custom', deadline: '2026-12-31', progressPct: 0, currentMetricLabel: '', statusNote: '', milestones: [
  { id: `${id}-2`, title: `${id} later`, dueDate: '2026-12-30', done, priority: 'high' },
  { id: `${id}-1`, title: `${id} next`, dueDate: '2026-12-24', done, priority: 'high', timeLimitMinutes: 60 },
] });
const base = (patch: Partial<SupervisorState> = {}): SupervisorState => {
  const s = createBlankSupervisorState();
  return { ...s, profile: { ...s.profile, workStart: '09:00', workEnd: '12:00' }, projects: [project('p', false), project('done', true)], habits: [habit('read', 0, { durationMinutes: 30 }), habit('huge', 0, { durationMinutes: 600 })], timeBlocks: [{ id: 'b', start: '09:30', end: '10:00', title: 'Meeting', pillar: 'x' }], ...patch };
};

const met = (date: string) => ({ date, habits: [{ id: 'h', value: 1, target: 1 }], quotas: [] });

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now); });
afterEach(() => vi.useRealTimers());

describe('planner', () => {
  it('fits tasks around blocks within working hours', () => {
    const plan = buildDayPlan(base(), now);
    expect(plan.map((b) => [b.title, b.start, b.end])).toEqual([['p next', '10:00', '11:00'], ['read', '09:00', '09:30']]);
    expect(buildDayPlan(base({ timeBlocks: plan }), now)).toEqual([]);
  });
  it('ignores blocks that are already over', () => {
    const plan = buildDayPlan(base(), new Date(2026, 11, 22, 10, 10));
    expect(plan.map((b) => [b.title, b.start])).toEqual([['p next', '10:15'], ['read', '11:25']]);
  });
  it('can plan inside unlocked blocks when the day is full', () => {
    const full = base({ timeBlocks: [{ id: 'o', start: '09:00', end: '12:00', title: 'Open work', pillar: 'x' }] });
    render(<PlanTodayCard state={full} onAccept={vi.fn()} />);
    fireEvent.click(screen.getByText('Plan my day'));
    fireEvent.click(screen.getByText('Plan inside unlocked blocks'));
    expect(screen.getByText('Add 2 to today')).toBeInTheDocument();
  });
  it('drops planned blocks after their day', () => {
    const planned = base({ timeBlocks: buildDayPlan(base(), now), progressDay: '2026-12-22' });
    expect(rolloverState(planned, '2026-12-23').timeBlocks).toEqual([]);
  });
  it('lets the user remove and accept proposals', () => {
    const accept = vi.fn();
    const { rerender } = render(<PlanTodayCard state={base()} onAccept={accept} />);
    fireEvent.click(screen.getByText('Plan my day'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove read' }));
    fireEvent.click(screen.getByText('Add 1 to today'));
    expect(accept.mock.calls[0][0]).toHaveLength(1);
    rerender(<PlanTodayCard state={base({ projects: [], habits: [] })} onAccept={accept} />);
    fireEvent.click(screen.getByText('Plan my day'));
    expect(screen.getByText(/Nothing new fits/)).toBeInTheDocument();
  });
});

describe('habit insights', () => {
  const s = base({ habits: [habit('h', 1)], history: ['21', '20', '18', '17', '15'].map((d) => met(`2026-12-${d}`)), focusSessions: [{ id: 'f', targetType: 'habit', targetId: 'h', targetLabel: 'h', durationMinutes: 25, distractions: 0, completedAt: '2026-12-21T10:00:00Z' }] });
  it('counts a streak with one rest day per week', () => {
    expect(habitStreak(s, s.habits[0], now)).toBe(5);
    expect(habitStreak(base(), habit('z', 0), now)).toBe(0);
  });
  it('builds the heatmap and the weekly draft', () => {
    expect(habitHeatmap(s, 2, now).map((d) => d.share)).toEqual([1, 1]);
    expect(habitHeatmap(base({ habits: [] }), 1, now)[0].share).toBe(0);
    expect(weeklyDraft(s, now).wins).toContain('1 focus sessions, 25 minutes.');
    expect(weeklyDraft(s, now).wins).toContain('h: 5 of 7 days.');
    expect(weeklyDraft(base({ habits: [habit('n', 0)], history: undefined, focusSessions: undefined }), now).blockers).toBe('n: only 0 of 7 days.');
    render(<StreakCard state={s} />);
    expect(screen.getByText('h: 5d')).toBeInTheDocument();
  });
});
