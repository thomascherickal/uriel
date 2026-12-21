// Uriel Cloud Sync — account records and auth-key hashing. Free for everyone, self-hostable.
// The server never sees the Vault password or encryption key: clients send a
// separate high-entropy auth key (derived client-side) and only its SHA-256 is stored.

export interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface CloudAccount {
  email: string;
  createdAtMs: number;
  authKeyHash: string;
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string | null | undefined): string | null {
  const email = raw?.trim().toLowerCase() ?? '';
  return EMAIL_RE.test(email) ? email : null;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function readBearer(req: Request): string | null {
  const match = /^Bearer\s+(\S{32,512})$/.exec(req.headers.get('authorization') ?? '');
  return match ? match[1] : null;
}

export async function loadAccount(kv: KvStore, email: string): Promise<CloudAccount | null> {
  const raw = await kv.get(`acct:${email}`);
  return raw ? (JSON.parse(raw) as CloudAccount) : null;
}

export async function saveAccount(kv: KvStore, acct: CloudAccount): Promise<void> {
  await kv.put(`acct:${acct.email}`, JSON.stringify(acct));
}

/** Returns the account only when the request carries a matching auth key. */
export async function authenticate(kv: KvStore, req: Request): Promise<CloudAccount | null> {
  const email = normalizeEmail(req.headers.get('x-uriel-email'));
  const authKey = readBearer(req);
  if (!email || !authKey) return null;
  const acct = await loadAccount(kv, email);
  if (!acct) return null;
  return timingSafeEqual(acct.authKeyHash, await sha256Hex(authKey)) ? acct : null;
}
