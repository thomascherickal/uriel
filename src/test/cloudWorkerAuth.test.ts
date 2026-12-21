import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_KEY, BASE, authed, call, makeEnv } from './cloudHelpers';
import type { CloudAccount } from '../../cloud/accounts';

afterEach(() => vi.useRealTimers());

describe('cloud worker — registration and auth keys', () => {
  it('registers once, then rejects duplicates and bad input', async () => {
    const { env, store } = makeEnv();
    expect((await call(env, authed('/v1/register', { method: 'POST' }))).status).toBe(201);
    const acct = JSON.parse(store.get('acct:me@uriel.app')!) as CloudAccount;
    expect(acct.authKeyHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(acct)).not.toContain(AUTH_KEY);
    expect((await call(env, authed('/v1/register', { method: 'POST' }))).status).toBe(409);
    expect((await call(env, authed('/v1/register', { method: 'POST' }, 'not-an-email'))).status).toBe(400);
    expect((await call(env, authed('/v1/register', { method: 'POST' }, 'a@b.co', 'short'))).status).toBe(400);
  });

  it('refuses vault access without the matching auth key (no header-only impersonation)', async () => {
    const { env } = makeEnv();
    await call(env, authed('/v1/register', { method: 'POST' }));
    const noAuth = new Request(`${BASE}/v1/vault`, { headers: { 'x-uriel-email': 'me@uriel.app' } });
    expect((await call(env, noAuth)).status).toBe(401);
    expect((await call(env, authed('/v1/vault', {}, 'me@uriel.app', 'x'.repeat(40)))).status).toBe(401);
    expect((await call(env, authed('/v1/vault', {}, 'other@uriel.app'))).status).toBe(401);
    expect((await call(env, authed('/v1/vault'))).status).toBe(200);
  });

  it('reports entitlement and blocks expired trials with 402', async () => {
    const { env } = makeEnv();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    await call(env, authed('/v1/register', { method: 'POST' }));
    expect((await call(env, authed('/v1/entitlement'))).body).toMatchObject({ tier: 'trial', cloudSyncAllowed: true });
    vi.setSystemTime(new Date('2026-03-01T00:00:00Z'));
    expect((await call(env, authed('/v1/entitlement'))).body.cloudSyncAllowed).toBe(false);
    expect((await call(env, authed('/v1/vault'))).status).toBe(402);
  });

  it('returns 404 for unknown routes', async () => {
    const { env } = makeEnv();
    expect((await call(env, new Request(`${BASE}/nope`))).status).toBe(404);
    expect((await call(env, new Request(`${BASE}/webhook/paypal`))).status).toBe(404);
  });
});
