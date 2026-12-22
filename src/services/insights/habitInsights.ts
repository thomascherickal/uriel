import type { DailyHabit, SupervisorState } from '../../types';
import { getLocalDateKey } from '../scheduler/scheduleMath';

const DAY_MS = 86_400_000;
const shift = (day: string, by: number) => new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY_MS).toISOString().slice(0, 10);

/** Days on which each habit reached its target, today included. */
function metDays(state: SupervisorState, habit: DailyHabit, today: string): Set<string> {
  const days = new Set((state.history ?? []).filter((r) => r.habits.some((e) => e.id === habit.id && e.value >= e.target)).map((r) => r.date));
  if (habit.currentValue >= habit.targetValue) days.add(today);
  return days;
}

/** Days met in a row. One missed day in any seven is a rest day and does not break the run. */
export function habitStreak(state: SupervisorState, habit: DailyHabit, now = new Date()): number {
  const today = getLocalDateKey(now);
  const days = metDays(state, habit, today);
  let cursor = days.has(today) ? today : shift(today, -1);
  let streak = 0;
  let sinceRest = 7;
  for (;;) {
    if (days.has(cursor)) {
      streak += 1;
      sinceRest += 1;
    } else if (sinceRest >= 6 && days.has(shift(cursor, -1))) {
      sinceRest = 0;
    } else {
      return streak;
    }
    cursor = shift(cursor, -1);
  }
}

/** Share of habits met on each of the last `length` days, oldest first. */
export function habitHeatmap(state: SupervisorState, length = 84, now = new Date()): { date: string; share: number }[] {
  const today = getLocalDateKey(now);
  const sets = state.habits.map((h) => metDays(state, h, today));
  return Array.from({ length }, (_, i) => {
    const date = shift(today, i - length + 1);
    return { date, share: sets.length ? sets.filter((s) => s.has(date)).length / sets.length : 0 };
  });
}

/** A first draft of the Saturday review, taken from the last seven days. */
export function weeklyDraft(state: SupervisorState, now = new Date()): { wins: string; blockers: string } {
  const week = habitHeatmap(state, 7, now);
  const counts = state.habits.map((h) => {
    const days = metDays(state, h, week[6].date);
    return { label: h.label, met: week.filter((d) => days.has(d.date)).length };
  });
  const sessions = (state.focusSessions ?? []).filter((s) => s.completedAt.slice(0, 10) >= week[0].date);
  const minutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const wins = [`${sessions.length} focus sessions, ${minutes} minutes.`, ...counts.filter((c) => c.met >= 5).map((c) => `${c.label}: ${c.met} of 7 days.`)];
  const blockers = counts.filter((c) => c.met < 3).map((c) => `${c.label}: only ${c.met} of 7 days.`);
  return { wins: wins.join('\n'), blockers: blockers.join('\n') };
}
