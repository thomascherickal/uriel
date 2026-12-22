import { describe, expect, it } from 'vitest';
import { createBlankSupervisorState } from '../../data/presets';
import { dayOf, mergeHistory, periodKey, rolloverState } from '../../services/rollover';
import { mergeVaultStates } from '../../services/vaultMerge';
import type { FrequencyCadence, SupervisorState } from '../../types';

const rec = (date: string, value: number, id = 'h') => ({ date, habits: [{ id, value, target: 1 }], quotas: [] });
const state = (day: string, value = 5): SupervisorState => ({
  ...createBlankSupervisorState(),
  progressDay: day,
  habits: (['daily', 'weekly', 'once', undefined] as (FrequencyCadence | undefined)[]).map((frequency, i) => ({ id: `h${i}`, label: 'H', category: 'custom', targetValue: 10, currentValue: value, unit: 'x', frequency })),
  weeklyQuotas: [{ id: 'q', label: 'Q', targetPerWeek: 3, completedThisWeek: value, unit: 'x', items: [] }],
  timeBlocks: [
    { id: 'a', start: '09:00', end: '10:00', title: 'A', pillar: 'p', done: true },
    { id: 'b', start: '10:00', end: '11:00', title: 'B', pillar: 'p', done: true, frequency: 'once' },
    { id: 'c', start: '11:00', end: '12:00', title: 'C', pillar: 'p', done: false },
  ],
});

describe('periodKey and dayOf', () => {
  it('groups days by frequency', () => {
    expect(periodKey('once', '2026-12-22')).toBe('once');
    expect(periodKey('monthly', '2026-12-22')).toBe('2026-12');
    expect(periodKey('weekly', '2026-12-21')).toBe(periodKey('weekly', '2026-12-27'));
    expect(periodKey('weekly', '2026-12-27')).not.toBe(periodKey('weekly', '2026-12-28'));
    expect(periodKey('biweekly', '2026-12-21')).not.toBe(periodKey('biweekly', '2027-01-04'));
    expect(periodKey('weekdays', '2026-12-22')).toBe('2026-12-22');
  });
  it('dates a vault by its counters, its last update, or today', () => {
    expect(dayOf(state('2026-01-02'))).toBe('2026-01-02');
    const old = { ...createBlankSupervisorState(), updatedAt: '2026-03-04T12:00:00' };
    expect(dayOf(old)).toBe('2026-03-04');
    expect(dayOf({ ...old, updatedAt: 'nope' }, new Date(2026, 4, 6))).toBe('2026-05-06');
  });
});

describe('rolloverState', () => {
  it('leaves the same day alone and stamps an undated vault', () => {
    const s = state('2026-12-22');
    expect(rolloverState(s, '2026-12-22')).toBe(s);
    expect(rolloverState({ ...s, progressDay: undefined, updatedAt: '2026-12-22T08:00:00' }, '2026-12-22').progressDay).toBe('2026-12-22');
  });
  it('resets only the counters whose period ended and keeps the day', () => {
    const next = rolloverState(state('2026-12-22'), '2026-12-23');
    expect(next.habits.map((h) => h.currentValue)).toEqual([0, 5, 5, 0]);
    expect(next.weeklyQuotas[0].completedThisWeek).toBe(5);
    expect(next.timeBlocks.map((b) => b.done)).toEqual([false, true, false]);
    expect(next.history?.[0]).toMatchObject({ date: '2026-12-22', quotas: [{ id: 'q', value: 5, target: 3 }] });
    expect(rolloverState(state('2026-12-22'), '2026-12-28').weeklyQuotas[0].completedThisWeek).toBe(0);
    expect(rolloverState(state('2026-12-22', 0), '2026-12-23').history).toBeUndefined();
  });
  it('merges history and never lets an older day beat today', () => {
    expect(mergeHistory([rec('2026-01-01', 1)], [rec('2026-01-01', 0, 'new')])[0].habits).toHaveLength(2);
    expect(mergeHistory([rec('2026-01-01', 2)], [rec('2026-01-01', 1), rec('2026-01-02', 3)]).map((r) => r.habits[0].value)).toEqual([3, 2]);
    expect(mergeHistory([rec('2026-01-01', 1)], [rec('2026-01-01', 4)])[0].habits[0].value).toBe(4);
    expect(mergeHistory()).toEqual([]);
    const merged = mergeVaultStates(state('2026-12-23', 1), state('2026-12-22', 9));
    expect(merged.habits[0].currentValue).toBe(1);
    expect(merged.history?.[0].habits[0].value).toBe(9);
  });
});
