import type { AnchorProject, DailyHabit, WeeklyQuota } from '../../../types';
import { formatLocalDateOffset } from '../../../services/autoPopulate';
import type { SeedHabit, SeedProject, SeedQuota } from './seed';

const DUE_DAYS = [[5, 12, 20, 28], [14, 30, 45, 58]];
const DEADLINES = [30, 60];
const PRIORITIES: ('critical' | 'high' | 'medium')[] = ['critical', 'high', 'high', 'medium'];
const MINUTE_UNITS = new Set(['mins', 'min', 'minutes']);

export function buildProjects(id: string, mission: string, seeds: SeedProject[]): AnchorProject[] {
  return seeds.map(([name, category, titles], p) => ({
    id: `preset-${id}-${p + 1}`, name, category, deadline: formatLocalDateOffset(DEADLINES[p]),
    progressPct: p === 0 ? 30 : 10, currentMetricLabel: `${titles[0]} in progress`, statusNote: mission,
    milestones: titles.map((title, i) => ({
      id: `${id}-p${p + 1}-m${i + 1}`, title, dueDate: formatLocalDateOffset(DUE_DAYS[p][i]),
      done: false, priority: p === 0 ? PRIORITIES[i] : i === 0 ? 'high' : 'medium',
    })),
  }));
}

export function buildQuotas(id: string, seeds: SeedQuota[]): WeeklyQuota[] {
  return seeds.map(([label, target, unit], i) => ({
    id: `q-${id}-${i + 1}`, label, targetPerWeek: target, maxCap: Math.ceil(target * 1.5),
    frequency: 'weekly', completedThisWeek: 0, unit, items: [],
  }));
}

export function buildHabits(id: string, seeds: SeedHabit[]): DailyHabit[] {
  return seeds.map(([label, category, target, unit, time], i) => ({
    id: `h-${id}-${i + 1}`, label, category, targetValue: target, maxLimit: Math.ceil(target * 1.5),
    currentValue: 0, unit, frequency: 'daily', blockedTime: time,
    ...(MINUTE_UNITS.has(unit) ? { durationMinutes: target } : {}),
  }));
}
