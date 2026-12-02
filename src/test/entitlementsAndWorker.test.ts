import { describe, expect, it } from 'vitest';
import { getEntitlements } from '../services/entitlements';
import cloudWorker from '../../cloud/worker';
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

  it('enforces server-side 30-day Cloud Sync trial and PayPal webhook upgrade in cloud/worker.ts', async () => {
    const store = new Map<string, string>();
    const env = {
      PAYPAL_WEBHOOK_SECRET: 'sec-123',
      URIEL_KV: {
        get: async (k: string) => store.get(k) ?? null,
        put: async (k: string, v: string) => { store.set(k, v); },
      },
    };

    // Expired trial gets HTTP 402 on /v1/vault
    store.set('acct:old@uriel.app', JSON.stringify({ email: 'old@uriel.app', tier: 'trial', trialStartedAtMs: 0, paidUntilMs: null }));
    const blocked = await cloudWorker.fetch(new Request('https://sync.uriel.app/v1/vault', { headers: { 'x-uriel-email': 'old@uriel.app' } }), env);
    expect(blocked.status).toBe(402);

    // PayPal webhook unlocks lifetime license
    const hook = await cloudWorker.fetch(
      new Request('https://sync.uriel.app/webhook/paypal', {
        method: 'POST',
        headers: { 'x-uriel-webhook-secret': 'sec-123' },
        body: JSON.stringify({ email: 'old@uriel.app', plan: 'lifetime' }),
      }),
      env,
    );
    expect(hook.status).toBe(200);

    // Zero-knowledge encrypted DSV-VAULT-V1 PUT succeeds after webhook
    const putOk = await cloudWorker.fetch(
      new Request('https://sync.uriel.app/v1/vault', {
        method: 'PUT',
        headers: { 'x-uriel-email': 'old@uriel.app' },
        body: JSON.stringify({ format: 'DSV-VAULT-V1', ciphertext: 'abc' }),
      }),
      env,
    );
    expect(putOk.status).toBe(200);
  });
});
