import type { AuthRecord } from '../../types';
import { fromBase64, PBKDF2_ITERATIONS, timingSafeEqual, toBase64 } from './encoding';

const AUTH_STORAGE_KEY = 'ds_auth_accounts_v1';

/**
 * Profile used only by `npm run dev` so contributors land straight in the app.
 * It is never saved and has no password hash; production builds always show sign-in.
 */
export const DEV_PROFILE: AuthRecord = {
  email: 'owner@uriel.local',
  displayName: 'Uriel Developer',
  salt: '',
  hash: '',
  iterations: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
};
export const DEV_SESSION_PASSWORD = 'dev-creator-session';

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

export function loadAuthAccounts(): AuthRecord[] {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as AuthRecord[]).filter((a) => a?.email && a.hash) : [];
  } catch {
    return [];
  }
}

export function saveAuthAccount(record: AuthRecord): AuthRecord[] {
  const accounts = loadAuthAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === record.email.toLowerCase());
  const updated = idx >= 0 ? accounts.map((a, i) => (i === idx ? record : a)) : [...accounts, record];
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
