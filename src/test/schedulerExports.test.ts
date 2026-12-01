import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  buildDailyCalendarIcs, buildOsAutoLaunchSnippet, createDefaultDailySchedule,
  fireBrowserNotification, requestBrowserNotificationPermission,
} from '../services/scheduler';

describe('scheduler exports & notifications', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('generates .ics alarm and OS cron/Windows Task Scheduler snippets', () => {
    const base = createDefaultDailySchedule();
    expect(buildDailyCalendarIcs(base)).toContain('DTSTART:20261201T100000');
    expect(buildDailyCalendarIcs({ ...base, daysOfWeek: [] }, 'https://app.test')).toContain('BYDAY=MO,TU,WE,TH,FR,SA,SU');
    expect(buildOsAutoLaunchSnippet(base).cron).toBe('0 10 * * *');
    expect(buildOsAutoLaunchSnippet({ ...base, timeOfDay: '08:15', daysOfWeek: [1, 2, 3, 4, 5] }, 'https://app.test').cron).toBe('15 8 * * 1,2,3,4,5');
  });

  it('handles Notification API unsupported, granted, and default states', async () => {
    const orig = globalThis.Notification;
    // @ts-expect-error test unsupported environment
    delete globalThis.Notification;
    expect(await requestBrowserNotificationPermission()).toBe('unsupported');
    expect(fireBrowserNotification('T', 'B')).toBe(false);

    class MockNotif {
      static permission: NotificationPermission = 'granted';
      static requestPermission = vi.fn().mockResolvedValue('granted');
      constructor(public title: string, public opts?: NotificationOptions) {}
    }
    vi.stubGlobal('Notification', MockNotif);
    expect(await requestBrowserNotificationPermission()).toBe('granted');
    expect(fireBrowserNotification('Check', 'Body')).toBe(true);

    MockNotif.permission = 'default';
    expect(await requestBrowserNotificationPermission()).toBe('granted');
    expect(fireBrowserNotification('Check', 'Body')).toBe(false);
    globalThis.Notification = orig;
  });
});
