import { afterEach, describe, expect, it, vi } from 'vitest';
import { BASE, authed, call, makeEnv, mockPayPal, paypalEvent } from './cloudHelpers';
import type { CloudAccount } from '../../cloud/accounts';

afterEach(() => vi.restoreAllMocks());
const acctOf = (store: Map<string, string>) => JSON.parse(store.get('acct:me@uriel.app')!) as CloudAccount;

describe('cloud worker — PayPal webhooks', () => {
  it('rejects unsigned or PayPal-rejected webhooks', async () => {
    const { env } = makeEnv();
    const unsigned = new Request(`${BASE}/webhook/paypal`, { method: 'POST', body: '{}' });
    expect((await call(env, unsigned)).status).toBe(401);
    mockPayPal('FAILURE');
    expect((await call(env, paypalEvent('e1', 'lifetime:me@uriel.app'))).status).toBe(401);
  });

  it('upgrades without resetting the trial, extends paid time, and ignores replays', async () => {
    const { env, store } = makeEnv();
    await call(env, authed('/v1/register', { method: 'POST' }));
    const trialStart = acctOf(store).trialStartedAtMs;
    mockPayPal();
    expect((await call(env, paypalEvent('e1', 'monthly:me@uriel.app'))).status).toBe(200);
    const first = acctOf(store);
    expect(first).toMatchObject({ tier: 'monthly', trialStartedAtMs: trialStart });
    expect((await call(env, paypalEvent('e1', 'monthly:me@uriel.app'))).body.duplicate).toBe(true);
    await call(env, paypalEvent('e2', 'annual:me@uriel.app'));
    expect(acctOf(store).paidUntilMs!).toBeGreaterThan(first.paidUntilMs! + 364 * 86_400_000);
    await call(env, paypalEvent('e3', 'lifetime:me@uriel.app'));
    await call(env, paypalEvent('e4', 'monthly:me@uriel.app'));
    expect(acctOf(store)).toMatchObject({ tier: 'lifetime', paidUntilMs: null });
  });

  it('holds payments for unregistered emails until they register', async () => {
    const { env, store } = makeEnv();
    mockPayPal();
    expect((await call(env, paypalEvent('e9', 'annual:me@uriel.app'))).status).toBe(202);
    await call(env, authed('/v1/register', { method: 'POST' }));
    expect(acctOf(store).tier).toBe('annual');
  });

  it('ignores unrelated events and bad custom_id values', async () => {
    const { env } = makeEnv();
    mockPayPal();
    const results = await Promise.all([
      paypalEvent('a', 'monthly:me@uriel.app', 'CUSTOMER.DISPUTE.CREATED'),
      paypalEvent('b', 'gold:me@uriel.app'), paypalEvent('c', 'monthly:bad'), paypalEvent('d', 'nocolon'),
    ].map((req) => call(env, req)));
    for (const r of results) expect(r.body.ignored).toBe(true);
  });
});
