import type { DailyCheckInLog, DailyScheduleConfig } from '../types';

export function createDefaultDailySchedule(): DailyScheduleConfig {
  return {
    enabled: true,
    timeOfDay: '20:00',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    autoOpenCheckIn: true,
    desktopNotifications: false,
    snoozeMinutes: 15,
    lastTriggeredDate: null,
    snoozedUntilIso: null,
    history: [],
  };
}

export function parseTimeOfDay(timeOfDay: string): { hours: number; minutes: number } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeOfDay.trim());
  if (!match) return { hours: 20, minutes: 0 };
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return { hours, minutes };
}

export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextScheduledRun(
  config: DailyScheduleConfig,
  now: Date = new Date()
): Date | null {
  if (!config.enabled || config.daysOfWeek.length === 0) return null;
  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);

  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      hours,
      minutes,
      0,
      0
    );
    if (!config.daysOfWeek.includes(candidate.getDay())) continue;
    const candidateDateKey = getLocalDateKey(candidate);
    if (offset === 0 && config.lastTriggeredDate === candidateDateKey) continue;
    if (candidate.getTime() > now.getTime()) {
      return candidate;
    }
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

export function shouldTriggerDailyCheckIn(
  config: DailyScheduleConfig,
  now: Date = new Date()
): boolean {
  if (!config.enabled || !config.autoOpenCheckIn) return false;
  if (!config.daysOfWeek.includes(now.getDay())) return false;

  const todayKey = getLocalDateKey(now);
  if (config.lastTriggeredDate === todayKey) return false;

  if (config.snoozedUntilIso) {
    const snoozeUntil = new Date(config.snoozedUntilIso).getTime();
    if (now.getTime() < snoozeUntil) return false;
  }

  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);
  const scheduledToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  );
  return now.getTime() >= scheduledToday.getTime();
}

export function snoozeSchedule(
  config: DailyScheduleConfig,
  minutes: number = config.snoozeMinutes,
  now: Date = new Date()
): DailyScheduleConfig {
  const safeMins = Math.max(1, Math.round(minutes));
  const until = new Date(now.getTime() + safeMins * 60_000).toISOString();
  return {
    ...config,
    snoozedUntilIso: until,
  };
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
  return {
    ...config,
    lastTriggeredDate: todayKey,
    snoozedUntilIso: null,
    history: [entry, ...config.history],
  };
}

export function buildDailyCalendarIcs(
  config: DailyScheduleConfig,
  appUrl = 'http://localhost:4173'
): string {
  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const byDay =
    config.daysOfWeek.length > 0
      ? config.daysOfWeek.map((d) => dayNames[d]).join(',')
      : 'MO,TU,WE,TH,FR,SA,SU';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Digital Supervisor//Daily Scheduler//EN',
    'BEGIN:VEVENT',
    'UID:digital-supervisor-daily-checkin@local',
    `DTSTART:20261201T${hh}${mm}00`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    'SUMMARY:Digital Supervisor — Daily Goal Progress Check-In',
    `DESCRIPTION:Update progress across all goals, habits, and deadlines: ${appUrl}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Time for your Digital Supervisor daily goal check-in!',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildOsAutoLaunchSnippet(
  config: DailyScheduleConfig,
  appUrl = 'http://localhost:4173'
): { cron: string; macosLinux: string; windows: string } {
  const { hours, minutes } = parseTimeOfDay(config.timeOfDay);
  const days =
    config.daysOfWeek.length === 7 || config.daysOfWeek.length === 0
      ? '*'
      : config.daysOfWeek.join(',');
  const cron = `${minutes} ${hours} * * ${days}`;
  return {
    cron,
    macosLinux: `${cron} xdg-open "${appUrl}" >/dev/null 2>&1 || open "${appUrl}"`,
    windows: `schtasks /Create /SC DAILY /TN "DigitalSupervisorCheckIn" /TR "cmd /c start ${appUrl}" /ST ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} /F`,
  };
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function fireBrowserNotification(title: string, body: string): boolean {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return false;
  }
  const notif = new Notification(title, { body });
  return Boolean(notif);
}
