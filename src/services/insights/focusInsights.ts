import type { FocusSession } from '../../types';

export interface FocusDay {
  date: string;
  minutes: number;
}

export interface FocusInsights {
  days: FocusDay[];
  totalMinutes: number;
  sessionCount: number;
  avgDistractions: number;
  topTarget: { label: string; minutes: number } | null;
  streakDays: number;
}

const DAY_MS = 86_400_000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Summarizes the last `windowDays` of Focus Sessions, ending today (UTC days). */
export function computeFocusInsights(sessions: FocusSession[], now = new Date(), windowDays = 7): FocusInsights {
  const todayMs = Date.parse(isoDay(now.getTime()));
  const days: FocusDay[] = Array.from({ length: windowDays }, (_, i) => ({ date: isoDay(todayMs - (windowDays - 1 - i) * DAY_MS), minutes: 0 }));
  const byDate = new Map(days.map((d) => [d.date, d]));
  const byTarget = new Map<string, number>();
  let distractions = 0;
  let sessionCount = 0;
  for (const s of sessions) {
    const day = byDate.get(s.completedAt.slice(0, 10));
    if (!day) continue;
    day.minutes += s.durationMinutes;
    distractions += s.distractions;
    sessionCount += 1;
    byTarget.set(s.targetLabel, (byTarget.get(s.targetLabel) ?? 0) + s.durationMinutes);
  }
  const top = [...byTarget.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    days,
    totalMinutes: days.reduce((sum, d) => sum + d.minutes, 0),
    sessionCount,
    avgDistractions: sessionCount ? Math.round((distractions / sessionCount) * 10) / 10 : 0,
    topTarget: top ? { label: top[0], minutes: top[1] } : null,
    streakDays: countFocusStreak(sessions, todayMs),
  };
}

/** Consecutive days with at least one Focus Session, counting back from today (or yesterday if today is empty). */
export function countFocusStreak(sessions: FocusSession[], todayMs: number): number {
  const active = new Set(sessions.map((s) => s.completedAt.slice(0, 10)));
  let cursor = active.has(isoDay(todayMs)) ? todayMs : todayMs - DAY_MS;
  let streak = 0;
  while (active.has(isoDay(cursor))) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}
