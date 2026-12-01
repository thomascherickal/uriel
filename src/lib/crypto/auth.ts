import type { AuthRecord } from '../../types';
import { fromBase64, PBKDF2_ITERATIONS, timingSafeEqual, toBase64 } from './encoding';

const AUTH_STORAGE_KEY = 'ds_auth_accounts_v1';

export const DEFAULT_OWNER_AUTH: AuthRecord = {
  email: 'thomascherickal@gmail.com',
  displayName: 'Thomas Cherickal',
  tier: 'owner',
  licenseKey: 'DS-OWNER-2026-PRO',
  salt: '5UaXIii7kB0WRAhA4KPsqg==',
  hash: 'F2Qh4RNCQJ1neDhVkEqo0Jqo97eYCoXBSWm2ps7Y6P4=',
  iterations: 310000,
  createdAt: '2026-12-01T00:00:00.000Z',
};

export async function hashPassword(
  password: string,
  saltB64?: string,
  iterations = PBKDF2_ITERATIONS
): Promise<{ salt: string; hash: string; iterations: number }> {
  const saltBytes = saltB64 ? fromBase64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return { salt: toBase64(saltBytes), hash: toBase64(new Uint8Array(bits)), iterations };
}

export async function verifyPassword(password: string, record: AuthRecord): Promise<boolean> {
  const derived = await hashPassword(password, record.salt, record.iterations);
  return timingSafeEqual(fromBase64(derived.hash), fromBase64(record.hash));
}

export function validateLicenseKey(key: string): { valid: boolean; tier: 'pro' | 'enterprise' } {
  const normalized = key.trim().toUpperCase();
  if (/^DS-PRO-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) return { valid: true, tier: 'pro' };
  if (/^DS-ENT-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) return { valid: true, tier: 'enterprise' };
  return { valid: false, tier: 'pro' };
}

export function generatePayPalLicenseKey(tier: 'pro' | 'enterprise' = 'pro'): string {
  const prefix = tier === 'enterprise' ? 'DS-ENT' : 'DS-PRO';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(4)))
      .map((b) => chars[b % chars.length])
      .join('');
  return `${prefix}-${block()}-${block()}`;
}

export function loadAuthAccounts(): AuthRecord[] {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return [DEFAULT_OWNER_AUTH];
    const parsed = JSON.parse(raw) as AuthRecord[];
    const hasOwner = parsed.some((a) => a.email.toLowerCase() === DEFAULT_OWNER_AUTH.email.toLowerCase());
    return hasOwner ? parsed : [DEFAULT_OWNER_AUTH, ...parsed];
  } catch {
    return [DEFAULT_OWNER_AUTH];
  }
}

export function saveAuthAccount(record: AuthRecord): AuthRecord[] {
  const accounts = loadAuthAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === record.email.toLowerCase());
  const updated = idx >= 0 ? accounts.map((a, i) => (i === idx ? record : a)) : [...accounts, record];
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
