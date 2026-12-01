import type { DailyScheduleConfig } from '../../types';
import { parseTimeOfDay } from './scheduleMath';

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
