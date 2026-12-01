import { describe, expect, it } from 'vitest';
import {
  acknowledgeSleepReminder, createDefaultSleepTimer, getMinutesUntilBedtime,
  isWithinSleepWindow, shouldTriggerSleepReminder, snoozeSleepReminder, toggleSleepChecklistItem,
} from '../services/sleepTimer';

describe('sleepTimer service', () => {
  it('evaluates overnight, same-day, equal, and disabled sleep windows', () => {
    const base = createDefaultSleepTimer();
    expect(isWithinSleepWindow({ ...base, enabled: false }, new Date(2026, 11, 1, 23, 0))).toBe(false);
    expect(isWithinSleepWindow({ ...base, bedtimeStart: '22:00', bedtimeEnd: '22:00' }, new Date(2026, 11, 1, 22, 0))).toBe(false);
    expect(isWithinSleepWindow(base, new Date(2026, 11, 1, 23, 0))).toBe(true);
    expect(isWithinSleepWindow(base, new Date(2026, 11, 1, 5, 30))).toBe(true);
    expect(isWithinSleepWindow(base, new Date(2026, 11, 1, 14, 0))).toBe(false);
    expect(typeof isWithinSleepWindow(base)).toBe('boolean');

    const nap = { ...base, bedtimeStart: '13:00', bedtimeEnd: '14:30' };
    expect(isWithinSleepWindow(nap, new Date(2026, 11, 1, 13, 30))).toBe(true);
    expect(isWithinSleepWindow(nap, new Date(2026, 11, 1, 15, 0))).toBe(false);
  });

  it('computes minutes until bedtime and gentle reminder triggers', () => {
    const base = createDefaultSleepTimer();
    expect(getMinutesUntilBedtime(base, new Date(2026, 11, 1, 23, 0))).toBe(0);
    expect(getMinutesUntilBedtime(base, new Date(2026, 11, 1, 21, 30))).toBe(60);
    expect(getMinutesUntilBedtime({ ...base, bedtimeStart: '01:00', bedtimeEnd: '06:00' }, new Date(2026, 11, 1, 23, 0))).toBe(120);
    expect(typeof getMinutesUntilBedtime(base)).toBe('number');

    const night = new Date(2026, 11, 1, 23, 0);
    expect(shouldTriggerSleepReminder(base, new Date(2026, 11, 1, 14, 0))).toBe(false);
    expect(shouldTriggerSleepReminder(base, night)).toBe(true);
    expect(typeof shouldTriggerSleepReminder(base)).toBe('boolean');

    const recent = { ...base, lastRemindedAtIso: new Date(2026, 11, 1, 22, 50).toISOString() };
    expect(shouldTriggerSleepReminder(recent, night)).toBe(false);
    expect(shouldTriggerSleepReminder(recent, new Date(2026, 11, 1, 23, 15))).toBe(true);

    const snoozed = snoozeSleepReminder(base, 15, night);
    expect(shouldTriggerSleepReminder(snoozed, new Date(2026, 11, 1, 23, 10))).toBe(false);
    expect(snoozeSleepReminder(base).snoozedUntilIso).toBeTruthy();

    const acked = acknowledgeSleepReminder(base, night);
    expect(shouldTriggerSleepReminder(acked, night)).toBe(false);
    expect(acknowledgeSleepReminder(base).dismissedForDate).toBeTruthy();

    const toggled = toggleSleepChecklistItem(base, 'slp-1');
    expect(toggled.checklist[0].done).toBe(true);
    expect(toggled.checklist[1].done).toBe(false);
  });
});
