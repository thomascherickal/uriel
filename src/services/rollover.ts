import type { DayRecord, FrequencyCadence, ProgressEntry, SupervisorState } from '../types';
import { getLocalDateKey } from './scheduler/scheduleMath';

export const HISTORY_LIMIT = 400;
const DAY_MS = 86_400_000;
const MONDAY_EPOCH = Date.UTC(1970, 0, 5);

/** The local day a state's counters belong to; older vaults are dated by their last update. */
export function dayOf(state: SupervisorState, now = new Date()): string {
  if (state.progressDay) return state.progressDay;
  const updated = new Date(state.updatedAt);
  return getLocalDateKey(Number.isNaN(updated.getTime()) ? now : updated);
}

/** Two days share a key when a counter of this frequency carries over between them. */
export function periodKey(frequency: FrequencyCadence, day: string): string {
  if (frequency === 'once') return 'once';
  if (frequency === 'monthly') return day.slice(0, 7);
  const days = Math.round((Date.parse(`${day}T00:00:00Z`) - MONDAY_EPOCH) / DAY_MS);
  if (frequency === 'weekly') return `w${Math.floor(days / 7)}`;
  if (frequency === 'biweekly') return `f${Math.floor(days / 14)}`;
  return day;
}

function higher(a: ProgressEntry[], b: ProgressEntry[]): ProgressEntry[] {
  const map = new Map(a.map((e) => [e.id, e]));
  for (const e of b) map.set(e.id, e.value >= (map.get(e.id)?.value ?? 0) ? e : map.get(e.id)!);
  return [...map.values()];
}

/** Combines day records, newest first, keeping the higher count for each item. */
export function mergeHistory(a: DayRecord[] = [], b: DayRecord[] = []): DayRecord[] {
  const map = new Map(a.map((r) => [r.date, r]));
  for (const r of b) {
    const old = map.get(r.date);
    map.set(r.date, old ? { date: r.date, habits: higher(old.habits, r.habits), quotas: higher(old.quotas, r.quotas) } : r);
  }
  return [...map.values()].sort((x, y) => y.date.localeCompare(x.date)).slice(0, HISTORY_LIMIT);
}

/** Records the finished day and resets the counters whose period has ended. */
export function rolloverState(state: SupervisorState, today = getLocalDateKey(new Date())): SupervisorState {
  const from = dayOf(state);
  if (from >= today) return state.progressDay ? state : { ...state, progressDay: from };
  const ended = (frequency: FrequencyCadence) => periodKey(frequency, from) !== periodKey(frequency, today);
  const record: DayRecord = {
    date: from,
    habits: state.habits.map((h) => ({ id: h.id, value: h.currentValue, target: h.targetValue })),
    quotas: state.weeklyQuotas.map((q) => ({ id: q.id, value: q.completedThisWeek, target: q.targetPerWeek })),
  };
  const worked = [...record.habits, ...record.quotas].some((e) => e.value > 0);
  return {
    ...state,
    progressDay: today,
    history: worked ? mergeHistory(state.history, [record]) : state.history,
    habits: state.habits.map((h) => (ended(h.frequency ?? 'daily') ? { ...h, currentValue: 0 } : h)),
    weeklyQuotas: state.weeklyQuotas.map((q) => (ended(q.frequency ?? 'weekly') ? { ...q, completedThisWeek: 0 } : q)),
    timeBlocks: state.timeBlocks.filter((b) => !b.plannedFor || b.plannedFor >= today).map((b) => (b.done && ended(b.frequency ?? 'daily') ? { ...b, done: false } : b)),
  };
}
