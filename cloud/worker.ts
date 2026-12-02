// Uriel Cloud Sync — Zero-Knowledge Edge Worker (Cloudflare Workers compatible)
// Enforces 30-day Cloud Trial & PayPal webhook entitlements on server time.
// Stores ONLY encrypted DSV-VAULT-V1 ciphertext (never plaintext or keys).

interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  URIEL_KV: KvStore;
  PAYPAL_WEBHOOK_SECRET: string;
}

interface CloudAccount {
  email: string;
  tier: 'trial' | 'monthly' | 'annual' | 'lifetime';
  trialStartedAtMs: number;
  paidUntilMs: number | null;
}

const TRIAL_MS = 30 * 86_400_000;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

function isEntitled(acct: CloudAccount, nowMs = Date.now()): boolean {
  if (acct.tier === 'lifetime') return true;
  if (acct.paidUntilMs && nowMs < acct.paidUntilMs) return true;
  return nowMs - acct.trialStartedAtMs < TRIAL_MS;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/webhook/paypal' && req.method === 'POST') {
      if (req.headers.get('x-uriel-webhook-secret') !== env.PAYPAL_WEBHOOK_SECRET) return json({ error: 'Unauthorized' }, 401);
      const body = (await req.json()) as { email?: string; plan?: CloudAccount['tier'] };
      if (!body.email || !body.plan) return json({ error: 'Missing email or plan' }, 400);
      const email = body.email.trim().toLowerCase();
      const now = Date.now();
      const paidUntilMs = body.plan === 'lifetime' ? null : now + (body.plan === 'annual' ? 365 : 31) * 86_400_000;
      const acct: CloudAccount = { email, tier: body.plan, trialStartedAtMs: now, paidUntilMs };
      await env.URIEL_KV.put(`acct:${email}`, JSON.stringify(acct));
      return json({ ok: true, account: acct });
    }

    const email = req.headers.get('x-uriel-email')?.trim().toLowerCase();
    if (!email) return json({ error: 'Missing x-uriel-email header' }, 401);
    const rawAcct = await env.URIEL_KV.get(`acct:${email}`);
    const acct: CloudAccount = rawAcct
      ? (JSON.parse(rawAcct) as CloudAccount)
      : { email, tier: 'trial', trialStartedAtMs: Date.now(), paidUntilMs: null };
    if (!rawAcct) await env.URIEL_KV.put(`acct:${email}`, JSON.stringify(acct));

    if (url.pathname === '/v1/entitlement') {
      return json({ email, tier: acct.tier, cloudSyncAllowed: isEntitled(acct), serverTimeMs: Date.now() });
    }
    if (!isEntitled(acct)) {
      return json({ error: '30-day Cloud Sync trial expired. Upgrade via PayPal ($5/mo, $50/yr, or $250 lifetime).' }, 402);
    }
    if (url.pathname === '/v1/vault' && req.method === 'GET') {
      return json({ envelope: JSON.parse((await env.URIEL_KV.get(`vault:${email}`)) ?? 'null') });
    }
    if (url.pathname === '/v1/vault' && req.method === 'PUT') {
      const payload = (await req.json()) as { format?: string };
      if (payload?.format !== 'DSV-VAULT-V1') return json({ error: 'Only encrypted DSV-VAULT-V1 envelopes accepted' }, 400);
      await env.URIEL_KV.put(`vault:${email}`, JSON.stringify(payload));
      return json({ saved: true, serverTimeMs: Date.now() });
    }
    return json({ error: 'Not found' }, 404);
  },
};
