// Uriel Cloud Sync — free, self-hostable Zero-Knowledge Edge Worker (Cloudflare Workers compatible).
// Requires a per-account auth key on every vault call and stores ONLY DSV-VAULT-V1 ciphertext.
// There are no plans, trials or payments: anyone who deploys it can sync their own devices.
import {
  authenticate, loadAccount, normalizeEmail, readBearer, saveAccount, sha256Hex,
  type CloudAccount, type KvStore,
} from './accounts';

export interface Env {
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

async function handleRegister(req: Request, env: Env): Promise<Response> {
  const email = normalizeEmail(req.headers.get('x-uriel-email'));
  const authKey = readBearer(req);
  if (!email || !authKey) return json({ error: 'Valid x-uriel-email and Bearer auth key required' }, 400);
  if (await loadAccount(env.URIEL_KV, email)) return json({ error: 'Account already registered' }, 409);
  const acct: CloudAccount = { email, createdAtMs: Date.now(), authKeyHash: await sha256Hex(authKey) };
  await saveAccount(env.URIEL_KV, acct);
  return json({ ok: true }, 201);
}

async function handleVault(req: Request, env: Env, acct: CloudAccount): Promise<Response> {
  const key = `vault:${acct.email}`;
  if (req.method === 'GET') return json({ envelope: JSON.parse((await env.URIEL_KV.get(key)) ?? 'null') as unknown });
  if (req.method === 'DELETE') {
    await env.URIEL_KV.put(key, 'null');
    return json({ deleted: true });
  }
  if (req.method !== 'PUT') return json({ error: 'Method not allowed' }, 405);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_VAULT_BYTES) return json({ error: 'Vault too large' }, 413);
  const payload = await readJson<{ format?: string; ciphertext?: unknown }>(raw);
  if (payload?.format !== 'DSV-VAULT-V1' || typeof payload.ciphertext !== 'string') {
    return json({ error: 'Only encrypted DSV-VAULT-V1 envelopes accepted' }, 400);
  }
  await env.URIEL_KV.put(key, raw);
  return json({ saved: true, serverTimeMs: Date.now() });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/v1/register' && req.method === 'POST') return handleRegister(req, env);
    if (pathname !== '/v1/account' && pathname !== '/v1/vault') return json({ error: 'Not found' }, 404);
    const acct = await authenticate(env.URIEL_KV, req);
    if (!acct) return json({ error: 'Unauthorized' }, 401);
    if (pathname === '/v1/account') return json({ email: acct.email, createdAtMs: acct.createdAtMs, serverTimeMs: Date.now() });
    return handleVault(req, env, acct);
  },
};
