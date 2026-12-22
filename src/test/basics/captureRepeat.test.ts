import { describe, expect, it } from 'vitest';
import { createBlankSupervisorState } from '../../data/presets';
import { parseDue, logHabit, addCapturedMilestone } from '../../services/capture';
import { parseCommandInput } from '../../services/commandParser';
import { executeCommandAction } from '../../services/commandExecutor';
import { withNextOccurrence } from '../../services/repeat';
import type { FrequencyCadence, SupervisorState } from '../../types';

const now = new Date(2026, 11, 22, 8, 0); // Tuesday
const state = (): SupervisorState => ({
  ...createBlankSupervisorState(),
  projects: ['App', 'Book'].map((name) => ({ id: name, name, category: 'custom', deadline: '2026-12-31', progressPct: 0, currentMetricLabel: '', statusNote: '', milestones: [] })),
  habits: [{ id: 'r', label: 'Reading', category: 'custom', targetValue: 30, currentValue: 0, unit: 'mins' }],
});

const queued = (frequency: FrequencyCadence, dueDate: string) =>
  withNextOccurrence([], { id: 'm', title: 't', dueDate, done: true, priority: 'high', frequency })[0]?.dueDate;

describe('quick capture', () => {
  it('reads due words', () => {
    expect([parseDue('friday', now), parseDue('tuesday', now), parseDue('tomorrow', now), parseDue('today', now), parseDue('2027-01-01', now)])
      .toEqual(['2026-12-25', '2026-12-29', '2026-12-23', '2026-12-22', '2027-01-01']);
  });
  it('logs a habit by name', () => {
    expect(executeCommandAction(state(), parseCommandInput('log reading 20m')).nextState.habits[0].currentValue).toBe(20);
    expect(logHabit(state(), 'swim', 1).message).toContain('No habit');
  });
  it('adds a milestone to the named project', () => {
    const next = executeCommandAction(state(), parseCommandInput('add milestone Chapter 3 to book by Friday')).nextState;
    expect(next.projects[1].milestones[0].title).toBe('Chapter 3');
    expect(addCapturedMilestone(state(), 'Letter to agents')!.projects[0].milestones[0].title).toBe('Letter to agents');
    expect(addCapturedMilestone({ ...state(), projects: [] }, 'x')).toBeNull();
  });
});

describe('repeating milestones', () => {
  it('queues the next date for each cadence', () => {
    expect([queued('daily', '2026-12-25'), queued('weekdays', '2026-12-25'), queued('weekly', '2026-12-25'), queued('biweekly', '2026-12-25'), queued('monthly', '2027-01-31'), queued('once', '2026-12-25')])
      .toEqual(['2026-12-26', '2026-12-28', '2027-01-01', '2027-01-08', '2027-02-28', undefined]);
  });
  it('keeps a weekday repeat that lands on a weekday', () => {
    expect(queued('weekdays', '2026-12-21')).toBe('2026-12-22');
  });
  it('does not queue the same one twice', () => {
    const done = { id: 'm', title: 't', dueDate: '2026-12-22', done: true, priority: 'high' as const, frequency: 'daily' as const };
    const once = withNextOccurrence([done], done);
    expect(withNextOccurrence(once, done)).toHaveLength(2);
  });
});
