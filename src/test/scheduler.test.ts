import { describe, expect, it } from 'vitest';
import {
  createDefaultDailySchedule, formatCountdownMs, getLocalDateKey,
  getNextScheduledRun, parseTimeOfDay, recordCheckInCompletion,
  shouldTriggerDailyCheckIn, snoozeSchedule,
} from '../services/scheduler';

describe('scheduler math & trigger rules', () => {
  it('parses times, formats countdowns, and computes next scheduled run', () => {
    expect(parseTimeOfDay('20:30')).toEqual({ hours: 20, minutes: 30 });
    expect(parseTimeOfDay('99:99')).toEqual({ hours: 23, minutes: 59 });
    expect(parseTimeOfDay('invalid')).toEqual({ hours: 20, minutes: 0 });
    expect(getLocalDateKey(new Date(2026, 11, 1))).toBe('2026-12-01');
    expect(formatCountdownMs(-1000)).toBe('00h 00m 00s');
    expect(formatCountdownMs(3_661_000)).toBe('01h 01m 01s');

    const base = createDefaultDailySchedule();
    const morning = new Date(2026, 11, 1, 9, 0, 0);
    expect(getNextScheduledRun({ ...base, enabled: false }, morning)).toBeNull();
    expect(getNextScheduledRun({ ...base, daysOfWeek: [] }, morning)).toBeNull();
    expect(getNextScheduledRun(base, morning)?.getDate()).toBe(1);
    expect(getNextScheduledRun({ ...base, lastTriggeredDate: '2026-12-01' }, morning)?.getDate()).toBe(2);
    expect(getNextScheduledRun(base, new Date(2026, 11, 1, 21, 0, 0))?.getDate()).toBe(2);
    expect(getNextScheduledRun({ ...base, daysOfWeek: [0] }, morning)?.getDay()).toBe(0);
    expect(getNextScheduledRun({ ...base, daysOfWeek: [99] }, morning)).toBeNull();
    expect(getNextScheduledRun(base)).toBeInstanceOf(Date);
  });

  it('evaluates trigger, snooze, and completion deduplication', () => {
    const base = createDefaultDailySchedule();
    const atTime = new Date(2026, 11, 1, 20, 0, 0);
    expect(shouldTriggerDailyCheckIn({ ...base, enabled: false }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, autoOpenCheckIn: false }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, daysOfWeek: [0] }, atTime)).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, new Date(2026, 11, 1, 19, 59, 0))).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, atTime)).toBe(true);
    expect(typeof shouldTriggerDailyCheckIn(base)).toBe('boolean');

    const snoozed = snoozeSchedule(base, 15, atTime);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 20, 10, 0))).toBe(false);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 20, 16, 0))).toBe(true);
    expect(snoozeSchedule(base).snoozedUntilIso).toBeTruthy();

    const completed = recordCheckInCompletion(base, '  Done  ', 5, atTime);
    expect(completed.history[0].summary).toBe('Done');
    expect(shouldTriggerDailyCheckIn(completed, atTime)).toBe(false);
    expect(recordCheckInCompletion(base, '  ', 2).history[0].summary).toContain('Daily goal progress');
  });
});
