import type { DailyCheckInLog, DailyScheduleConfig } from '../../types';
import { getLocalDateKey, parseTimeOfDay } from './scheduleMath';

export function getNextReviewRun(config: DailyScheduleConfig, now: Date = new Date()): Date | null {
  if (!config.enabled || config.daysOfWeek.length === 0) return null;
  const { hours, minutes } = parseTimeOfDay(config.reviewTimeOfDay ?? '16:00');
  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hours, minutes, 0, 0);
    if (!config.daysOfWeek.includes(candidate.getDay())) continue;
    if (offset === 0 && config.lastReviewDate === getLocalDateKey(candidate)) continue;
    if (candidate.getTime() > now.getTime()) return candidate;
  }
  return null;
}

export function shouldTriggerDailyReview(config: DailyScheduleConfig, now: Date = new Date()): boolean {
  if (!config.enabled || !config.autoOpenCheckIn) return false;
  if (!config.daysOfWeek.includes(now.getDay())) return false;
  if (config.lastReviewDate === getLocalDateKey(now)) return false;
  if (config.snoozedUntilIso && now.getTime() < new Date(config.snoozedUntilIso).getTime()) return false;
  const { hours, minutes } = parseTimeOfDay(config.reviewTimeOfDay ?? '16:00');
  const scheduledToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
  return now.getTime() >= scheduledToday.getTime();
}

export function recordDailyReviewCompletion(
  config: DailyScheduleConfig,
  summary: string,
  goalsUpdatedCount: number,
  now: Date = new Date(),
): DailyScheduleConfig {
  const todayKey = getLocalDateKey(now);
  const entry: DailyCheckInLog = {
    id: `rev-${now.getTime()}`,
    date: todayKey,
    completedAt: now.toISOString(),
    summary: summary.trim() || 'Daily 4:00 PM review completed.',
    goalsUpdatedCount,
  };
  return { ...config, lastReviewDate: todayKey, snoozedUntilIso: null, history: [entry, ...config.history] };
}
