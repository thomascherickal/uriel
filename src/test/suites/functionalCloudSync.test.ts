import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_KEY, authed, call, makeEnv, mockPayPal, paypalEvent } from '../cloudHelpers';

const VAULT = { format: 'DSV-VAULT-V1', version: 1, ciphertext: 'c2VhbGVk', iv: 'aXY=', salt: 'c2FsdA==', savedAt: '2026-12-21T09:00:00Z' };
const register = (email: string) => authed('/v1/register', { method: 'POST' }, email, AUTH_KEY);

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe('Functional — paid cloud sync journey through the worker', () => {
  it('registers, syncs during the trial, is blocked after it, and is restored by a PayPal payment', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const { env } = makeEnv();
    const email = 'traveller@uriel.app';

    expect((await call(env, register(email))).status).toBe(201);
    const trial = await call(env, authed('/v1/entitlement', {}, email));
    expect(trial.body).toMatchObject({ tier: 'trial', cloudSyncAllowed: true });

    expect((await call(env, authed('/v1/vault', { method: 'PUT', body: JSON.stringify(VAULT) }, email))).status).toBe(200);
    expect((await call(env, authed('/v1/vault', {}, email))).body).toMatchObject({ envelope: VAULT });
    expect((await call(env, authed('/v1/vault', {}, email, 'x'.repeat(40)))).status).toBe(401);

    vi.setSystemTime(new Date('2027-01-15T00:00:00Z'));
    expect((await call(env, authed('/v1/vault', {}, email))).status).toBe(402);

    mockPayPal();
    expect((await call(env, paypalEvent('EVT-1', `annual:${email}`))).status).toBe(200);
    const paid = await call(env, authed('/v1/entitlement', {}, email));
    expect(paid.body).toMatchObject({ tier: 'annual', cloudSyncAllowed: true });
    expect((await call(env, authed('/v1/vault', {}, email))).body).toMatchObject({ envelope: VAULT });
  });

  it('applies a payment made before registration once the account is created', async () => {
    const { env } = makeEnv();
    mockPayPal();
    const email = 'early@uriel.app';
    expect((await call(env, paypalEvent('EVT-2', `lifetime:${email}`))).body).toMatchObject({ pending: true });
    expect((await call(env, register(email))).body).toMatchObject({ tier: 'lifetime' });
    expect((await call(env, authed('/v1/entitlement', {}, email))).body).toMatchObject({ tier: 'lifetime', cloudSyncAllowed: true });
    expect((await call(env, paypalEvent('EVT-2', `lifetime:${email}`))).body).toMatchObject({ duplicate: true });
  });
});
