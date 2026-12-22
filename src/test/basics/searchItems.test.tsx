import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { searchState } from '../../services/search';
import { logHabit, addCapturedMilestone } from '../../services/capture';
import { PlanTodayCard } from '../../components/planner/PlanTodayCard';
import { JournalSearchView } from '../../components/views/JournalSearchView';
import type { SupervisorState } from '../../types';

const two = (n: number) => String(n).padStart(2, '0');

const full = (): SupervisorState => ({
  ...createBlankSupervisorState(),
  journal: undefined,
  projects: [{ id: 'p', name: 'Zed book', category: 'custom', deadline: '2026-12-31', progressPct: 0, currentMetricLabel: '', statusNote: '', milestones: [{ id: 'm', title: 'Zed chapter', dueDate: '2026-12-30', done: false, priority: 'high' }] }],
  habits: [{ id: 'h', label: 'Zed reading', category: 'custom', targetValue: 1, currentValue: 0, unit: 'x' }, { id: 'i', label: 'Other', notes: 'zed note', category: 'custom', targetValue: 1, currentValue: 0, unit: 'x' }],
  timeBlocks: [{ id: 'b', start: '09:00', end: '10:00', title: 'Zed block', pillar: 'x' }],
  saturdayReviews: [{ id: 'r', weekOf: '2026-12-19', pillarScores: {}, wins: 'zed win', blockers: '', nextWeekTargets: '', createdAt: '' }],
});

describe('search over every kind of item', () => {
  it('finds each kind', () => {
    expect(searchState(full(), 'zed').map((h) => h.kind)).toEqual(['Project', 'Milestone', 'Habit', 'Habit', 'Time block', 'Review']);
  });
  it('leaves other habits alone and keeps a milestone without a date', () => {
    expect(logHabit(full(), 'reading', 2).nextState.habits[1].currentValue).toBe(0);
    expect(addCapturedMilestone(full(), 'Plain', '2027-01-02')!.projects[0].milestones[1].dueDate).toBe('2027-01-02');
  });
  it('starts a journal when there is none', () => {
    let state = full();
    render(<JournalSearchView state={state} onOpen={vi.fn()} onChangeState={(u) => { state = u(state); }} />);
    fireEvent.change(screen.getByLabelText("Today's note"), { target: { value: 'first' } });
    expect(state.journal?.[0].text).toBe('first');
  });
  it('skips a meeting that is already on the day', async () => {
    const now = new Date();
    const ics = `BEGIN:VEVENT\nDTSTART:${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}T090000\nSUMMARY:Zed block\nEND:VEVENT`;
    const accept = vi.fn();
    render(<PlanTodayCard state={full()} onAccept={accept} />);
    fireEvent.change(screen.getByLabelText(/Import today/), { target: { files: [{ name: 'a.ics', text: async () => ics }] } });
    await waitFor(() => expect(accept).toHaveBeenCalledWith([]));
  });
});
