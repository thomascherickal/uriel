import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  decryptVault, DEFAULT_OWNER_AUTH, encryptVault, generatePayPalLicenseKey,
  hashPassword, loadAuthAccounts, saveAuthAccount, validateLicenseKey, verifyPassword,
} from '../lib/crypto';
import { createThomasDefaultState } from '../data/presets';
import type { AuthRecord } from '../types';

describe('crypto auth & AES-256-GCM vault', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('hashes and verifies passwords with PBKDF2-SHA256', async () => {
    const hashed = await hashPassword('SuperSecret!99', undefined, 1000);
    const rec: AuthRecord = { ...DEFAULT_OWNER_AUTH, salt: hashed.salt, hash: hashed.hash, iterations: 1000 };
    expect(await verifyPassword('SuperSecret!99', rec)).toBe(true);
    expect(await verifyPassword('WrongPass', rec)).toBe(false);
    expect(await verifyPassword('SuperSecret!99', { ...rec, hash: 'AAAA' })).toBe(false);
  });

  it('encrypts and decrypts SupervisorState with AES-256-GCM', async () => {
    const state = createThomasDefaultState();
    const env = await encryptVault(state, 'VaultPass#2026', state.profile.email);
    expect(env.format).toBe('DSV-VAULT-V1');
    expect((await decryptVault(env, 'VaultPass#2026')).profile.email).toBe(state.profile.email);
    await expect(decryptVault({ ...env, format: 'BAD' as 'DSV-VAULT-V1' }, 'VaultPass#2026')).rejects.toThrow(/Unsupported/i);
  }, 15000);

  it('validates & generates PayPal license keys and manages local auth accounts', () => {
    expect(validateLicenseKey(generatePayPalLicenseKey('pro'))).toEqual({ valid: true, tier: 'pro' });
    expect(validateLicenseKey(generatePayPalLicenseKey('enterprise'))).toEqual({ valid: true, tier: 'enterprise' });
    expect(validateLicenseKey(generatePayPalLicenseKey())).toEqual({ valid: true, tier: 'pro' });
    expect(validateLicenseKey('INVALID')).toEqual({ valid: false, tier: 'pro' });

    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);
    const user: AuthRecord = { ...DEFAULT_OWNER_AUTH, email: 'alice@example.com', displayName: 'Alice', tier: 'pro' };
    expect(saveAuthAccount(user)).toHaveLength(2);
    expect(saveAuthAccount({ ...user, displayName: 'Alice 2' }).find((a) => a.email === 'alice@example.com')?.displayName).toBe('Alice 2');
    localStorage.setItem('ds_auth_accounts_v1', JSON.stringify([user]));
    expect(loadAuthAccounts()[0].email).toBe(DEFAULT_OWNER_AUTH.email);
    localStorage.setItem('ds_auth_accounts_v1', '{broken');
    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);
  });
});
