import { vi } from 'vitest';
import cloudWorker, { type Env } from '../../cloud/worker';

export const AUTH_KEY = 'k'.repeat(40);
export const BASE = 'https://sync.uriel.app';

export function makeEnv(): { env: Env; store: Map<string, string> } {
  const store = new Map<string, string>();
  const env: Env = {
    PAYPAL_CLIENT_ID: 'cid', PAYPAL_CLIENT_SECRET: 'csec', PAYPAL_WEBHOOK_ID: 'wh-1',
    URIEL_KV: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } },
  };
  return { env, store };
}

export function authed(path: string, init: RequestInit = {}, email = 'me@uriel.app', key = AUTH_KEY): Request {
  return new Request(`${BASE}${path}`, { ...init, headers: { 'x-uriel-email': email, authorization: `Bearer ${key}`, ...init.headers } });
}

export async function call(env: Env, req: Request): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await cloudWorker.fetch(req, env);
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

export const SIG_HEADERS = {
  'paypal-transmission-id': 't1', 'paypal-transmission-time': 'now', 'paypal-cert-url': 'https://api.paypal.com/cert',
  'paypal-auth-algo': 'SHA256withRSA', 'paypal-transmission-sig': 'sig',
};

export function paypalEvent(id: string, customId: string, type = 'PAYMENT.CAPTURE.COMPLETED'): Request {
  return new Request(`${BASE}/webhook/paypal`, {
    method: 'POST', headers: SIG_HEADERS, body: JSON.stringify({ id, event_type: type, resource: { custom_id: customId } }),
  });
}

/** Mocks PayPal's OAuth + verify-webhook-signature endpoints. */
export function mockPayPal(status: 'SUCCESS' | 'FAILURE' = 'SUCCESS') {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith('/v1/oauth2/token')) return new Response(JSON.stringify({ access_token: 'tok' }));
    return new Response(JSON.stringify({ verification_status: status }));
  });
}
