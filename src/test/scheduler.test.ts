import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  buildDailyCalendarIcs,
  buildOsAutoLaunchSnippet,
  createDefaultDailySchedule,
  fireBrowserNotification,
  formatCountdownMs,
  getLocalDateKey,
  getNextScheduledRun,
  parseTimeOfDay,
  recordCheckInCompletion,
  requestBrowserNotificationPermission,
  shouldTriggerDailyCheckIn,
  snoozeSchedule,
} from '../services/scheduler';

describe('daily auto-run scheduler module', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('parses HH:MM times and clamps out-of-range values', () => {
    expect(parseTimeOfDay('20:30')).toEqual({ hours: 20, minutes: 30 });
    expect(parseTimeOfDay('99:99')).toEqual({ hours: 23, minutes: 59 });
    expect(parseTimeOfDay('invalid')).toEqual({ hours: 20, minutes: 0 });
  });

  it('formats local date keys and countdown strings', () => {
    expect(getLocalDateKey(new Date(2026, 11, 1))).toBe('2026-12-01');
    expect(formatCountdownMs(0)).toBe('00h 00m 00s');
    expect(formatCountdownMs(-1000)).toBe('00h 00m 00s');
    expect(formatCountdownMs(3_661_000)).toBe('01h 01m 01s');
  });

  it('computes next scheduled run across disabled, active, already-triggered, and weekday-filtered schedules', () => {
    const base = createDefaultDailySchedule();
    const morning = new Date(2026, 11, 1, 9, 0, 0); // Tue Dec 1 2026, 09:00

    expect(getNextScheduledRun({ ...base, enabled: false }, morning)).toBeNull();
    expect(getNextScheduledRun({ ...base, daysOfWeek: [] }, morning)).toBeNull();

    // Same day before 20:00
    const nextSameDay = getNextScheduledRun(base, morning);
    expect(nextSameDay?.getDate()).toBe(1);
    expect(nextSameDay?.getHours()).toBe(20);

    // Same day already triggered -> schedules next day
    const nextAfterDone = getNextScheduledRun(
      { ...base, lastTriggeredDate: '2026-12-01' },
      morning
    );
    expect(nextAfterDone?.getDate()).toBe(2);

    // After 20:00 -> schedules next day
    const night = new Date(2026, 11, 1, 21, 0, 0);
    expect(getNextScheduledRun(base, night)?.getDate()).toBe(2);

    // Filtered day of week (only Sunday = 0)
    const sundayOnly = getNextScheduledRun({ ...base, daysOfWeek: [0] }, morning);
    expect(sundayOnly?.getDay()).toBe(0);

    // Unmatchable day of week returns null
    expect(getNextScheduledRun({ ...base, daysOfWeek: [99] }, morning)).toBeNull();

    // Default `now` parameter branch
    expect(getNextScheduledRun(base)).toBeInstanceOf(Date);
  });

  it('evaluates trigger conditions including snooze, day-of-week, and completion', () => {
    const base = createDefaultDailySchedule();
    const before = new Date(2026, 11, 1, 19, 59, 0);
    const atTime = new Date(2026, 11, 1, 20, 0, 0);

    expect(shouldTriggerDailyCheckIn({ ...base, enabled: false }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, autoOpenCheckIn: false }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, daysOfWeek: [0] }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, before)).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, atTime)).toBe(true);
    expect(typeof shouldTriggerDailyCheckIn(base)).toBe('boolean');

    // Snoozed until 20:15
    const snoozed = snoozeSchedule(base, 15, atTime);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 20, 10, 0))).toBe(false);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 20, 16, 0))).toBe(true);
    // Default args on snoozeSchedule
    expect(snoozeSchedule(base).snoozedUntilIso).toBeTruthy();

    // Completed today -> should not re-trigger today
    const completed = recordCheckInCompletion(base, '  Updated book & violin  ', 5, atTime);
    expect(completed.lastTriggeredDate).toBe('2026-12-01');
    expect(completed.history[0].summary).toBe('Updated book & violin');
    expect(shouldTriggerDailyCheckIn(completed, atTime)).toBe(false);

    // Blank summary fallback + default now
    const blankCompleted = recordCheckInCompletion(base, '   ', 2);
    expect(blankCompleted.history[0].summary).toContain('Daily goal progress check-in completed');
  });

  it('generates RFC 5545 .ics calendar alarm and OS cron/Windows Task Scheduler snippets', () => {
    const base = createDefaultDailySchedule();
    const ics = buildDailyCalendarIcs(base);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20261201T200000');
    expect(ics).toContain('BYDAY=SU,MO,TU,WE,TH,FR,SA');

    const icsEmptyDays = buildDailyCalendarIcs({ ...base, daysOfWeek: [] }, 'https://app.test');
    expect(icsEmptyDays).toContain('BYDAY=MO,TU,WE,TH,FR,SA,SU');
    expect(icsEmptyDays).toContain('https://app.test');

    const snippetsAll = buildOsAutoLaunchSnippet(base);
    expect(snippetsAll.cron).toBe('0 20 * * *');
    expect(snippetsAll.windows).toContain('/ST 20:00');

    const snippetsWeekdays = buildOsAutoLaunchSnippet(
      { ...base, timeOfDay: '08:15', daysOfWeek: [1, 2, 3, 4, 5] },
      'https://app.test'
    );
    expect(snippetsWeekdays.cron).toBe('15 8 * * 1,2,3,4,5');
    expect(snippetsWeekdays.macosLinux).toContain('https://app.test');
  });

  it('handles browser Notification permission and firing safely', async () => {
    const origNotif = globalThis.Notification;

    // Unsupported environment
    // @ts-expect-error testing missing Notification global
    delete globalThis.Notification;
    expect(await requestBrowserNotificationPermission()).toBe('unsupported');
    expect(fireBrowserNotification('Title', 'Body')).toBe(false);

    // Granted environment
    const instances: Array<{ title: string; body?: string }> = [];
    class MockNotification {
      static permission: NotificationPermission = 'granted';
      static requestPermission = vi.fn().mockResolvedValue('granted');
      constructor(title: string, opts?: NotificationOptions) {
        instances.push({ title, body: opts?.body });
      }
    }
    vi.stubGlobal('Notification', MockNotification);
    expect(await requestBrowserNotificationPermission()).toBe('granted');
    expect(fireBrowserNotification('Check-In', 'Update goals')).toBe(true);
    expect(instances).toHaveLength(1);

    // Default -> requestPermission branch
    MockNotification.permission = 'default';
    expect(await requestBrowserNotificationPermission()).toBe('granted');
    expect(fireBrowserNotification('Check-In', 'Denied')).toBe(false);

    globalThis.Notification = origNotif;
  });
});
