import { describe, expect, it, vi } from 'vitest';
import { createBlankSupervisorState } from '../data/presets';
import {
  autoPopulateSupervisorState, deriveDisplayNameFromEmail, detectDesktopNotificationsEnabled,
  detectPreferredTheme, detectSystemTimezone, formatLocalDateOffset, suggestNextBlockWindow,
} from '../services/autoPopulate';

describe('Permanent Auto-Population Engine', () => {
  it('detects system timezone, OS theme, desktop notifications, rolling dates, block slots, and display names', () => {
    expect(detectSystemTimezone().length).toBeGreaterThan(0);
    const spyIntl = vi.spyOn(Intl, 'DateTimeFormat').mockImplementationOnce((() => ({ resolvedOptions: () => ({ timeZone: '' }) })) as never);
    expect(detectSystemTimezone()).toBe('UTC');
    spyIntl.mockRestore();
    const spyThrow = vi.spyOn(Intl, 'DateTimeFormat').mockImplementationOnce(() => { throw new Error('unsupported'); });
    expect(detectSystemTimezone()).toBe('UTC');
    spyThrow.mockRestore();

    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as never;
    expect(detectPreferredTheme()).toBe('light');
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
    expect(detectPreferredTheme()).toBe('dark');
    window.matchMedia = undefined as never;
    expect(detectPreferredTheme()).toBe('dark');
    window.matchMedia = origMatchMedia;

    const origNotif = globalThis.Notification;
    Object.defineProperty(globalThis, 'Notification', { value: { permission: 'granted' }, configurable: true });
    expect(detectDesktopNotificationsEnabled()).toBe(true);
    Object.defineProperty(globalThis, 'Notification', { value: origNotif, configurable: true });

    expect(formatLocalDateOffset(30, new Date(2026, 0, 1))).toBe('2026-01-31');
    expect(suggestNextBlockWindow([], '09:00')).toEqual({ start: '09:00', end: '10:00' });
    expect(suggestNextBlockWindow([{ id: '1', start: '09:00', end: '11:30', title: 'A', pillar: 'P' }])).toEqual({ start: '11:30', end: '12:30' });
    expect(suggestNextBlockWindow([], 'bad-time', new Date(2026, 0, 1, 14, 0))).toEqual({ start: '14:00', end: '15:00' });
    expect(deriveDisplayNameFromEmail('alex.rivera@acme.com')).toBe('Alex Rivera');
    expect(deriveDisplayNameFromEmail('owner@uriel.local')).toBe('');

    const blank = createBlankSupervisorState('');
    const hydrated = autoPopulateSupervisorState(
      { ...blank, profile: { ...blank.profile, name: '', email: '', timezone: 'UTC' }, dailySchedule: undefined as never },
      { account: { displayName: '', email: 'maya.lin@studio.io' } },
    );
    expect(hydrated.profile.email).toBe('maya.lin@studio.io');
    expect(hydrated.profile.name).toBe('Maya Lin');
    expect(hydrated.profile.timezone).toBe(detectSystemTimezone());

    const kept = autoPopulateSupervisorState({ ...hydrated, profile: { ...hydrated.profile, timezone: 'Asia/Tokyo' } });
    expect(kept.profile.timezone).toBe('Asia/Tokyo');
  });
});
