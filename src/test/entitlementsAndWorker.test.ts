import { describe, expect, it } from 'vitest';
import { getEntitlements } from '../services/entitlements';
import type { AuthRecord } from '../types';

const TRIAL_ACCT: AuthRecord = {
  email: 'u@uriel.app', displayName: 'U', tier: 'trial', licenseKey: 'DS-TRIAL-30D',
  salt: 's', hash: 'h', iterations: 310000,
  createdAt: '2026-12-01T00:00:00.000Z', trialStartedAt: '2026-12-01T00:00:00.000Z',
};

describe('Open-Core Entitlements (Free Local Core + Paid Cloud Sync)', () => {
  it('always permits Local Core and gates Cloud Sync by active trial or license', () => {
    expect(getEntitlements(null)).toMatchObject({ localCoreAllowed: true, cloudSyncAllowed: false });
    expect(getEntitlements({ ...TRIAL_ACCT, tier: 'owner' })).toMatchObject({ localCoreAllowed: true, cloudSyncAllowed: true });
    expect(getEntitlements({ ...TRIAL_ACCT, tier: 'pro' })).toMatchObject({ localCoreAllowed: true, cloudSyncAllowed: true });

    const active = getEntitlements(TRIAL_ACCT, Date.parse('2026-12-10T00:00:00.000Z'));
    expect(active.localCoreAllowed).toBe(true);
    expect(active.cloudSyncAllowed).toBe(true);
    expect(active.cloudTrialDaysRemaining).toBe(21);

    const expired = getEntitlements(TRIAL_ACCT, Date.parse('2027-01-05T00:00:00.000Z'));
    expect(expired.localCoreAllowed).toBe(true);
    expect(expired.cloudSyncAllowed).toBe(false);
    expect(expired.cloudStatusLabel).toContain('Local Core Free');
  });
});
