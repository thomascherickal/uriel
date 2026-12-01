import type { SleepTimerConfig } from '../types';
import { getLocalDateKey, parseTimeOfDay } from './scheduler/scheduleMath';

export function createDefaultSleepTimer(): SleepTimerConfig {
  return {
    enabled: true,
    bedtimeStart: '22:30',
    bedtimeEnd: '06:30',
    reminderIntervalMinutes: 20,
    snoozeMinutes: 15,
    gentleStyle: 'amber-chime',
    dimUiDuringWindow: true,
    customMessage: 'Time to wind down gently — protect tomorrow’s focus and energy.',
    snoozedUntilIso: null,
    lastRemindedAtIso: null,
    dismissedForDate: null,
    checklist: [
      { id: 'slp-1', title: 'Wrap up active tabs & save vault', detail: 'Persist today’s progress to store/vault.dsv before shutting down.', done: false },
      { id: 'slp-2', title: 'Dim screens & silence notifications', detail: 'Switch to warm light and put phone on quiet mode.', done: false },
      { id: 'slp-3', title: 'Set tomorrow’s 10:00 AM priority', detail: 'Pick one anchor milestone to start with at 10:00 AM check-in.', done: false },
    ],
  };
}

function toMinutesOfDay(timeStr: string): number {
  const { hours, minutes } = parseTimeOfDay(timeStr);
  return hours * 60 + minutes;
}

export function isWithinSleepWindow(config: SleepTimerConfig, now: Date = new Date()): boolean {
  if (!config.enabled) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  const start = toMinutesOfDay(config.bedtimeStart);
  const end = toMinutesOfDay(config.bedtimeEnd);
  if (start === end) return false;
  if (start < end) return current >= start && current < end;
  return current >= start || current < end;
}

export function getMinutesUntilBedtime(config: SleepTimerConfig, now: Date = new Date()): number {
  if (isWithinSleepWindow(config, now)) return 0;
  const current = now.getHours() * 60 + now.getMinutes();
  const start = toMinutesOfDay(config.bedtimeStart);
  const diff = start - current;
  return diff >= 0 ? diff : 24 * 60 + diff;
}

export function shouldTriggerSleepReminder(config: SleepTimerConfig, now: Date = new Date()): boolean {
  if (!isWithinSleepWindow(config, now)) return false;
  if (config.dismissedForDate === getLocalDateKey(now)) return false;
  if (config.snoozedUntilIso && now.getTime() < new Date(config.snoozedUntilIso).getTime()) return false;
  if (config.lastRemindedAtIso) {
    const elapsedMs = now.getTime() - new Date(config.lastRemindedAtIso).getTime();
    if (elapsedMs < Math.max(1, config.reminderIntervalMinutes) * 60_000) return false;
  }
  return true;
}

export function snoozeSleepReminder(
  config: SleepTimerConfig,
  minutes: number = config.snoozeMinutes,
  now: Date = new Date(),
): SleepTimerConfig {
  const safeMins = Math.max(1, Math.round(minutes));
  return {
    ...config,
    snoozedUntilIso: new Date(now.getTime() + safeMins * 60_000).toISOString(),
    lastRemindedAtIso: now.toISOString(),
  };
}

export function acknowledgeSleepReminder(config: SleepTimerConfig, now: Date = new Date()): SleepTimerConfig {
  return {
    ...config,
    dismissedForDate: getLocalDateKey(now),
    snoozedUntilIso: null,
    lastRemindedAtIso: now.toISOString(),
  };
}

export function toggleSleepChecklistItem(config: SleepTimerConfig, itemId: string): SleepTimerConfig {
  return {
    ...config,
    checklist: config.checklist.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
  };
}
