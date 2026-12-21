import type { AuthRecord } from '../../types';

const LEGACY_PROFILES_KEY = 'ds_auth_accounts_v1';

/** The one local profile Uriel uses: there is no sign-in and nothing leaves the device. */
export const LOCAL_PROFILE: AuthRecord = {
  email: 'me@uriel.local',
  displayName: 'Uriel User',
  salt: '',
  hash: '',
  iterations: 0,
  createdAt: '2026-12-21T00:00:00.000Z',
};

/** Profile used only by `npm run dev`, so a developer's existing store/vault.dsv keeps opening. */
export const DEV_PROFILE: AuthRecord = {
  ...LOCAL_PROFILE,
  email: 'owner@uriel.local',
  displayName: 'Uriel Developer',
  createdAt: '2026-12-01T00:00:00.000Z',
};
/** Password the dev profile's legacy encrypted vault was saved with. Not a user secret. */
export const DEV_SESSION_PASSWORD = 'dev-creator-session';

/** Emails of profiles made by older versions, whose browser vaults may still be stored under them. */
export function loadLegacyProfileEmails(): string[] {
  try {
    const raw = localStorage.getItem(LEGACY_PROFILES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((a: { email?: unknown }) => a?.email).filter((e): e is string => typeof e === 'string' && e.length > 0);
  } catch {
    return [];
  }
}
