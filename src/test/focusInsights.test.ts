import { describe, expect, it } from 'vitest';
import type { FocusSession } from '../types';
import { computeFocusInsights, countFocusStreak } from '../services/insights/focusInsights';

const at = (date: string, minutes: number, label = 'Book', distractions = 0): FocusSession => ({
  id: `${date}-${label}-${minutes}`, targetType: 'project', targetId: label, targetLabel: label,
  durationMinutes: minutes, distractions, completedAt: `${date}T10:00:00.000Z`,
});
const NOW = new Date('2026-12-21T15:00:00Z');

describe('Focus insights', () => {
  it('summarizes the last 7 days and ignores older sessions', () => {
    const sessions = [at('2026-12-21', 25, 'Book', 2), at('2026-12-21', 50, 'Violin', 1), at('2026-12-15', 30, 'Book'), at('2026-12-01', 90)];
    const r = computeFocusInsights(sessions, NOW);
    expect(r.days.map((d) => d.date)).toEqual(['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']);
    expect(r.days.at(-1)!.minutes).toBe(75);
    expect(r).toMatchObject({ totalMinutes: 105, sessionCount: 3, avgDistractions: 1, topTarget: { label: 'Book', minutes: 55 } });
  });

  it('returns zeros and no top target for an empty history', () => {
    expect(computeFocusInsights([], NOW)).toMatchObject({ totalMinutes: 0, sessionCount: 0, avgDistractions: 0, topTarget: null, streakDays: 0 });
  });

  it('counts streaks from today, or from yesterday when today has no session yet', () => {
    const today = Date.parse('2026-12-21T00:00:00Z');
    expect(countFocusStreak([at('2026-12-21', 5), at('2026-12-20', 5), at('2026-12-18', 5)], today)).toBe(2);
    expect(countFocusStreak([at('2026-12-20', 5), at('2026-12-19', 5)], today)).toBe(2);
    expect(countFocusStreak([at('2026-12-18', 5)], today)).toBe(0);
  });
});
