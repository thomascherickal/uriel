import type { AuthRecord, SupervisorState, ThemeMode, TimeBlock } from '../types';
import { createDefaultDailySchedule } from './scheduler';

export function detectSystemTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && tz.trim() ? tz : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function detectPreferredTheme(): ThemeMode {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

export function detectDesktopNotificationsEnabled(): boolean {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

export function formatLocalDateOffset(daysFromNow: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + daysFromNow);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.min(23, n))).padStart(2, '0');
}

export function suggestNextBlockWindow(
  blocks: TimeBlock[],
  workStart = '09:00',
  baseDate: Date = new Date(),
): { start: string; end: string } {
  const lastEnd = blocks.length > 0 ? blocks[blocks.length - 1].end : '';
  const match = /^(\d{2}):(\d{2})$/.exec(lastEnd || workStart);
  const baseHour = match ? Number(match[1]) : baseDate.getHours();
  const baseMin = match ? Number(match[2]) : 0;
  const startTotal = Math.min(22 * 60, baseHour * 60 + baseMin);
  const endTotal = Math.min(23 * 60 + 30, startTotal + 60);
  return {
    start: `${pad2(Math.floor(startTotal / 60))}:${String(startTotal % 60).padStart(2, '0')}`,
    end: `${pad2(Math.floor(endTotal / 60))}:${String(endTotal % 60).padStart(2, '0')}`,
  };
}

export function deriveDisplayNameFromEmail(email: string): string {
  const local = email.trim().split('@')[0];
  if (!local || local === 'owner') return '';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function autoPopulateSupervisorState(
  state: SupervisorState,
  opts?: { account?: Pick<AuthRecord, 'displayName' | 'email'> | null },
): SupervisorState {
  const sysTz = detectSystemTimezone();
  const accountEmail = opts?.account?.email?.trim() ?? '';
  const accountName = opts?.account?.displayName?.trim() ?? '';
  const email = state.profile.email.trim() || accountEmail;
  const derivedName = deriveDisplayNameFromEmail(email);
  const name = state.profile.name.trim() || accountName || derivedName;
  const timezone = (!state.profile.timezone.trim() || state.profile.timezone === 'UTC') ? sysTz : state.profile.timezone;
  const schedule = state.dailySchedule ?? createDefaultDailySchedule();
  const desktopNotifications = schedule.desktopNotifications || detectDesktopNotificationsEnabled();

  return {
    ...state,
    profile: { ...state.profile, name, email, timezone },
    dailySchedule: { ...schedule, desktopNotifications },
  };
}
