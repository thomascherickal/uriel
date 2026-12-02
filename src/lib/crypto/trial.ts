import type { AuthRecord } from '../../types';

export const TRIAL_DURATION_DAYS = 30;
const MS_PER_DAY = 86_400_000;

export interface TrialStatus {
  isTrial: boolean;
  expired: boolean;
  daysRemaining: number;
  expiresAt: string | null;
}

export function getTrialStatus(record: AuthRecord, nowMs = Date.now()): TrialStatus {
  if (record.tier !== 'trial') {
    return { isTrial: false, expired: false, daysRemaining: 0, expiresAt: null };
  }
  const startMs = Date.parse(record.trialStartedAt || record.createdAt);
  const totalMs = TRIAL_DURATION_DAYS * MS_PER_DAY;
  const elapsedMs = Math.max(0, nowMs - startMs);
  const expired = elapsedMs >= totalMs;
  const daysRemaining = expired ? 0 : Math.ceil((totalMs - elapsedMs) / MS_PER_DAY);
  return {
    isTrial: true,
    expired,
    daysRemaining,
    expiresAt: new Date(startMs + totalMs).toISOString(),
  };
}
