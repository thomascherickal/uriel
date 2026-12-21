import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyPayment, isEntitled, normalizeEmail, timingSafeEqual, type CloudAccount } from '../../cloud/accounts';
import { apiBase, parsePaymentGrant, verifyPayPalSignature } from '../../cloud/paypal';
import { SIG_HEADERS, makeEnv } from './cloudHelpers';

afterEach(() => vi.restoreAllMocks());
const ACCT: CloudAccount = { email: 'a@b.co', tier: 'trial', trialStartedAtMs: 0, paidUntilMs: null, authKeyHash: 'h' };
const signed = () => new Request('https://x/webhook/paypal', { method: 'POST', headers: SIG_HEADERS });

describe('cloud accounts helpers', () => {
  it('normalizes emails and compares hashes safely', () => {
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(undefined)).toBeNull();
    expect(normalizeEmail('  Me@Uriel.App ')).toBe('me@uriel.app');
    expect(timingSafeEqual('ab', 'abc')).toBe(false);
    expect(timingSafeEqual('ab', 'ac')).toBe(false);
    expect(timingSafeEqual('ab', 'ab')).toBe(true);
  });

  it('treats unexpired paid time as entitled and keeps lifetime sticky', () => {
    const now = 100 * 86_400_000;
    expect(isEntitled(ACCT, now)).toBe(false);
    expect(isEntitled({ ...ACCT, tier: 'lifetime' }, now)).toBe(true);
    expect(isEntitled({ ...ACCT, tier: 'monthly', paidUntilMs: now + 1 }, now)).toBe(true);
    expect(isEntitled({ ...ACCT, tier: 'monthly', paidUntilMs: now - 1 }, now)).toBe(false);
    expect(applyPayment({ ...ACCT, tier: 'lifetime' }, 'monthly', now)).toMatchObject({ tier: 'lifetime', paidUntilMs: null });
    expect(applyPayment(ACCT, 'monthly', now).paidUntilMs).toBe(now + 31 * 86_400_000);
  });
});

describe('PayPal verification', () => {
  it('uses the sandbox base when configured', () => {
    const { env } = makeEnv();
    expect(apiBase(env)).toBe('https://api-m.paypal.com');
    expect(apiBase({ ...env, PAYPAL_API_BASE: 'https://api-m.sandbox.paypal.com' })).toContain('sandbox');
  });

  it('fails closed on missing config, OAuth errors, verify errors and network errors', async () => {
    const { env } = makeEnv();
    expect(await verifyPayPalSignature(signed(), '{}', { ...env, PAYPAL_WEBHOOK_ID: '' })).toBe(false);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy.mockResolvedValueOnce(new Response('', { status: 401 }));
    expect(await verifyPayPalSignature(signed(), '{}', env)).toBe(false);
    fetchSpy.mockResolvedValueOnce(new Response('{}'));
    expect(await verifyPayPalSignature(signed(), '{}', env)).toBe(false);
    fetchSpy.mockResolvedValueOnce(new Response(JSON.stringify({ access_token: 't' })));
    fetchSpy.mockResolvedValueOnce(new Response('', { status: 500 }));
    expect(await verifyPayPalSignature(signed(), '{}', env)).toBe(false);
    fetchSpy.mockRejectedValueOnce(new Error('offline'));
    expect(await verifyPayPalSignature(signed(), '{}', env)).toBe(false);
  });

  it('reads custom_id from purchase units and needs an event id', () => {
    const resource = { purchase_units: [{ custom_id: 'annual:a@b.co' }] };
    expect(parsePaymentGrant({ id: 'e', event_type: 'PAYMENT.SALE.COMPLETED', resource })).toEqual({ eventId: 'e', email: 'a@b.co', plan: 'annual' });
    expect(parsePaymentGrant({ event_type: 'PAYMENT.SALE.COMPLETED', resource })).toBeNull();
    expect(parsePaymentGrant({ id: 'e', event_type: 'PAYMENT.SALE.COMPLETED' })).toBeNull();
  });
});
