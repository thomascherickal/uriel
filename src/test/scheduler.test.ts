import { describe, expect, it } from 'vitest';
import {
  createDefaultDailySchedule, formatCountdownMs, getLocalDateKey, getNextReviewRun,
  getNextScheduledRun, parseTimeOfDay, recordCheckInCompletion, recordDailyReviewCompletion,
  shouldTriggerDailyCheckIn, shouldTriggerDailyReview, snoozeSchedule,
} from '../services/scheduler';

describe('scheduler math & 10am check-in / 4pm review rules', () => {
  it('parses times, formats countdowns, and computes next 10am check-in run', () => {
    expect(parseTimeOfDay('10:30')).toEqual({ hours: 10, minutes: 30 });
    expect(parseTimeOfDay('99:99')).toEqual({ hours: 23, minutes: 59 });
    expect(parseTimeOfDay('invalid')).toEqual({ hours: 10, minutes: 0 });
    expect(getLocalDateKey(new Date(2026, 11, 1))).toBe('2026-12-01');
    expect(formatCountdownMs(-1000)).toBe('00h 00m 00s');
    expect(formatCountdownMs(3_661_000)).toBe('01h 01m 01s');

    const base = createDefaultDailySchedule();
    expect(base.timeOfDay).toBe('10:00');
    expect(base.reviewTimeOfDay).toBe('16:00');
    const early = new Date(2026, 11, 1, 9, 0, 0);
    expect(getNextScheduledRun({ ...base, enabled: false }, early)).toBeNull();
    expect(getNextScheduledRun({ ...base, daysOfWeek: [] }, early)).toBeNull();
    expect(getNextScheduledRun(base, early)?.getDate()).toBe(1);
    expect(getNextScheduledRun({ ...base, lastTriggeredDate: '2026-12-01' }, early)?.getDate()).toBe(2);
    expect(getNextScheduledRun(base, new Date(2026, 11, 1, 11, 0, 0))?.getDate()).toBe(2);
    expect(getNextScheduledRun({ ...base, daysOfWeek: [0] }, early)?.getDay()).toBe(0);
    expect(getNextScheduledRun({ ...base, daysOfWeek: [99] }, early)).toBeNull();
    expect(getNextScheduledRun(base)).toBeInstanceOf(Date);
  });

  it('evaluates 10am check-in and 4pm review triggers, snooze, and completion', () => {
    const base = createDefaultDailySchedule();
    const atTen = new Date(2026, 11, 1, 10, 0, 0);
    expect(shouldTriggerDailyCheckIn({ ...base, enabled: false }, atTen)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, autoOpenCheckIn: false }, atTen)).toBe(false);
    expect(shouldTriggerDailyCheckIn({ ...base, daysOfWeek: [0] }, atTen)).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, new Date(2026, 11, 1, 9, 59, 0))).toBe(false);
    expect(shouldTriggerDailyCheckIn(base, atTen)).toBe(true);
    expect(typeof shouldTriggerDailyCheckIn(base)).toBe('boolean');

    const snoozed = snoozeSchedule(base, 15, atTen);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 10, 10, 0))).toBe(false);
    expect(shouldTriggerDailyCheckIn(snoozed, new Date(2026, 11, 1, 10, 16, 0))).toBe(true);
    expect(snoozeSchedule(base).snoozedUntilIso).toBeTruthy();

    const completed = recordCheckInCompletion(base, '  Done  ', 5, atTen);
    expect(completed.history[0].summary).toBe('Done');
    expect(shouldTriggerDailyCheckIn(completed, atTen)).toBe(false);
    expect(recordCheckInCompletion(base, '  ', 2).history[0].summary).toContain('Daily goal progress');

    const atFour = new Date(2026, 11, 1, 16, 0, 0);
    expect(getNextReviewRun({ ...base, enabled: false }, atTen)).toBeNull();
    expect(getNextReviewRun({ ...base, daysOfWeek: [] }, atTen)).toBeNull();
    expect(getNextReviewRun({ ...base, reviewTimeOfDay: undefined }, atTen)?.getHours()).toBe(16);
    expect(getNextReviewRun({ ...base, lastReviewDate: '2026-12-01' }, atTen)?.getDate()).toBe(2);
    expect(getNextReviewRun(base, new Date(2026, 11, 1, 17, 0, 0))?.getDate()).toBe(2);
    expect(getNextReviewRun({ ...base, daysOfWeek: [0] }, atTen)?.getDay()).toBe(0);
    expect(getNextReviewRun({ ...base, daysOfWeek: [99] }, atTen)).toBeNull();
    expect(getNextReviewRun(base)).toBeInstanceOf(Date);

    expect(shouldTriggerDailyReview({ ...base, enabled: false }, atFour)).toBe(false);
    expect(shouldTriggerDailyReview({ ...base, autoOpenCheckIn: false }, atFour)).toBe(false);
    expect(shouldTriggerDailyReview({ ...base, daysOfWeek: [0] }, atFour)).toBe(false);
    expect(shouldTriggerDailyReview(base, new Date(2026, 11, 1, 15, 59, 0))).toBe(false);
    expect(shouldTriggerDailyReview({ ...base, reviewTimeOfDay: undefined }, atFour)).toBe(true);
    expect(shouldTriggerDailyReview(snoozeSchedule(base, 15, atFour), new Date(2026, 11, 1, 16, 5, 0))).toBe(false);
    expect(typeof shouldTriggerDailyReview(base)).toBe('boolean');

    const revDone = recordDailyReviewCompletion(base, '  Reviewed  ', 3, atFour);
    expect(revDone.history[0].summary).toBe('Reviewed');
    expect(shouldTriggerDailyReview(revDone, atFour)).toBe(false);
    expect(recordDailyReviewCompletion(base, '  ', 1).history[0].summary).toContain('4:00 PM review');
  });
});
