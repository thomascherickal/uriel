import type { DailyCheckInLog, DailyScheduleConfig } from '../../types';

export function createDefaultDailySchedule(): DailyScheduleConfig {
  return {
    enabled: true,
    timeOfDay: '10:00',
    reviewTimeOfDay: '16:00',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    autoOpenCheckIn: true,
    desktopNotifications: false,
    snoozeMinutes: 15,
    lastTriggeredDate: null,
    lastReviewDate: null,
    snoozedUntilIso: null,
    history: [],
  };
}

export function parseTimeOfDay(timeOfDay: string): { hours: number; minutes: number } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeOfDay.trim());
  if (!match) return { hours: 10, minutes: 0 };
  return {
    hours: Math.min(23, Math.max(0, Number(match[1]))),
    minutes: Math.min(59, Math.max(0, Number(match[2]))),
  };
}

export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextScheduledRun(config: DailyScheduleConfig, now: Date = new Date()): Date | null {
  if (!config.enabled || config.daysOfWeek.length === 0) return null;
  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);
  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hours, minutes, 0, 0);
    if (!config.daysOfWeek.includes(candidate.getDay())) continue;
    if (offset === 0 && config.lastTriggeredDate === getLocalDateKey(candidate)) continue;
    if (candidate.getTime() > now.getTime()) return candidate;
  }
  return null;
}

export function formatCountdownMs(ms: number): string {
  const safeSecs = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safeSecs / 3600);
  const m = Math.floor((safeSecs % 3600) / 60);
  const s = safeSecs % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function shouldTriggerDailyCheckIn(config: DailyScheduleConfig, now: Date = new Date()): boolean {
  if (!config.enabled || !config.autoOpenCheckIn) return false;
  if (!config.daysOfWeek.includes(now.getDay())) return false;
  if (config.lastTriggeredDate === getLocalDateKey(now)) return false;
  if (config.snoozedUntilIso && now.getTime() < new Date(config.snoozedUntilIso).getTime()) return false;
  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);
  const scheduledToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
  return now.getTime() >= scheduledToday.getTime();
}

export function snoozeSchedule(
  config: DailyScheduleConfig,
  minutes: number = config.snoozeMinutes,
  now: Date = new Date()
): DailyScheduleConfig {
  const safeMins = Math.max(1, Math.round(minutes));
  return { ...config, snoozedUntilIso: new Date(now.getTime() + safeMins * 60_000).toISOString() };
}

export function recordCheckInCompletion(
  config: DailyScheduleConfig,
  summary: string,
  goalsUpdatedCount: number,
  now: Date = new Date()
): DailyScheduleConfig {
  const todayKey = getLocalDateKey(now);
  const entry: DailyCheckInLog = {
    id: `chk-${now.getTime()}`,
    date: todayKey,
    completedAt: now.toISOString(),
    summary: summary.trim() || 'Daily goal progress check-in completed.',
    goalsUpdatedCount,
  };
  return { ...config, lastTriggeredDate: todayKey, snoozedUntilIso: null, history: [entry, ...config.history] };
}
