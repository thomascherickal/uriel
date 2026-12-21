// Uriel Cloud Sync — Zero-Knowledge Edge Worker (Cloudflare Workers compatible).
// Enforces the 30-day Cloud Trial and PayPal entitlements on server time, requires a
// per-account auth key on every vault call, and stores ONLY DSV-VAULT-V1 ciphertext.
import {
  applyPayment, authenticate, isEntitled, loadAccount, normalizeEmail, readBearer, saveAccount, sha256Hex,
  type CloudAccount, type KvStore,
} from './accounts';
import { parsePaymentGrant, verifyPayPalSignature, type PayPalEnv, type PayPalEvent } from './paypal';

export interface Env extends PayPalEnv {
  URIEL_KV: KvStore;
}

export const MAX_VAULT_BYTES = 5 * 1024 * 1024;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

async function readJson<T>(raw: string): Promise<T | null> {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function handlePayPal(req: Request, env: Env): Promise<Response> {
  const raw = await req.text();
  if (!(await verifyPayPalSignature(req, raw, env))) return json({ error: 'Invalid PayPal signature' }, 401);
  const grant = parsePaymentGrant(JSON.parse(raw) as PayPalEvent) // verified above, so raw is valid JSON;
  if (!grant) return json({ ok: true, ignored: true });
  if (await env.URIEL_KV.get(`evt:${grant.eventId}`)) return json({ ok: true, duplicate: true });
  await env.URIEL_KV.put(`evt:${grant.eventId}`, '1');
  const acct = await loadAccount(env.URIEL_KV, grant.email);
  if (!acct) {
    await env.URIEL_KV.put(`pending:${grant.email}`, grant.plan);
    return json({ ok: true, pending: true }, 202);
  }
  await saveAccount(env.URIEL_KV, applyPayment(acct, grant.plan));
  return json({ ok: true });
}

async function handleRegister(req: Request, env: Env): Promise<Response> {
  const email = normalizeEmail(req.headers.get('x-uriel-email'));
  const authKey = readBearer(req);
  if (!email || !authKey) return json({ error: 'Valid x-uriel-email and Bearer auth key required' }, 400);
  if (await loadAccount(env.URIEL_KV, email)) return json({ error: 'Account already registered' }, 409);
  let acct: CloudAccount = {
    email, tier: 'trial', trialStartedAtMs: Date.now(), paidUntilMs: null, authKeyHash: await sha256Hex(authKey),
  };
  const pending = await env.URIEL_KV.get(`pending:${email}`);
  if (pending === 'monthly' || pending === 'annual' || pending === 'lifetime') acct = applyPayment(acct, pending);
  await saveAccount(env.URIEL_KV, acct);
  return json({ ok: true, tier: acct.tier }, 201);
}

async function handleVault(req: Request, env: Env, acct: CloudAccount): Promise<Response> {
  if (req.method === 'GET') {
    return json({ envelope: JSON.parse((await env.URIEL_KV.get(`vault:${acct.email}`)) ?? 'null') as unknown });
  }
  if (req.method !== 'PUT') return json({ error: 'Method not allowed' }, 405);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_VAULT_BYTES) return json({ error: 'Vault too large' }, 413);
  const payload = await readJson<{ format?: string; ciphertext?: unknown }>(raw);
  if (payload?.format !== 'DSV-VAULT-V1' || typeof payload.ciphertext !== 'string') {
    return json({ error: 'Only encrypted DSV-VAULT-V1 envelopes accepted' }, 400);
  }
  await env.URIEL_KV.put(`vault:${acct.email}`, raw);
  return json({ saved: true, serverTimeMs: Date.now() });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/webhook/paypal' && req.method === 'POST') return handlePayPal(req, env);
    if (pathname === '/v1/register' && req.method === 'POST') return handleRegister(req, env);
    if (pathname !== '/v1/entitlement' && pathname !== '/v1/vault') return json({ error: 'Not found' }, 404);
    const acct = await authenticate(env.URIEL_KV, req);
    if (!acct) return json({ error: 'Unauthorized' }, 401);
    const allowed = isEntitled(acct);
    if (pathname === '/v1/entitlement') {
      return json({ email: acct.email, tier: acct.tier, cloudSyncAllowed: allowed, serverTimeMs: Date.now() });
    }
    if (!allowed) {
      return json({ error: '30-day Cloud Sync trial expired. Upgrade via PayPal ($5/mo, $50/yr, or $250 lifetime).' }, 402);
    }
    return handleVault(req, env, acct);
  },
};
