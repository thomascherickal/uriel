import type { AuthRecord } from '../types';
import { getTrialStatus } from '../lib/crypto/trial';

export interface UserEntitlements {
  localCoreAllowed: true;
  cloudSyncAllowed: boolean;
  cloudTrialDaysRemaining: number;
  cloudStatusLabel: string;
}

export function getEntitlements(account: AuthRecord | null, nowMs = Date.now()): UserEntitlements {
  if (!account) {
    return {
      localCoreAllowed: true,
      cloudSyncAllowed: false,
      cloudTrialDaysRemaining: 0,
      cloudStatusLabel: 'Local Core (Free Forever)',
    };
  }
  if (account.tier === 'owner' || account.tier === 'pro' || account.tier === 'enterprise') {
    return {
      localCoreAllowed: true,
      cloudSyncAllowed: true,
      cloudTrialDaysRemaining: 0,
      cloudStatusLabel: `Cloud Sync Active (${account.tier.toUpperCase()})`,
    };
  }
  const trial = getTrialStatus(account, nowMs);
  if (!trial.expired) {
    return {
      localCoreAllowed: true,
      cloudSyncAllowed: true,
      cloudTrialDaysRemaining: trial.daysRemaining,
      cloudStatusLabel: `Cloud Sync Trial (${trial.daysRemaining}d left)`,
    };
  }
  return {
    localCoreAllowed: true,
    cloudSyncAllowed: false,
    cloudTrialDaysRemaining: 0,
    cloudStatusLabel: 'Local Core Free · Cloud Sync Trial Expired ($5/mo, $50/yr, or $250 lifetime)',
  };
}
