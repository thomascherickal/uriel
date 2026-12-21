import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  decryptVault, DEV_PROFILE, encryptVault, hashPassword, loadAuthAccounts, saveAuthAccount, verifyPassword,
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
    const rec: AuthRecord = { ...DEV_PROFILE, salt: hashed.salt, hash: hashed.hash, iterations: 1000 };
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

  it('starts with no local profiles and keeps only valid saved ones', () => {
    expect(loadAuthAccounts()).toEqual([]);
    const user: AuthRecord = { ...DEV_PROFILE, email: 'alice@example.com', displayName: 'Alice', hash: 'h' };
    expect(saveAuthAccount(user)).toHaveLength(1);
    expect(saveAuthAccount({ ...user, email: 'bob@example.com' })).toHaveLength(2);
    const updated = saveAuthAccount({ ...user, displayName: 'Alice 2' });
    expect(updated.map((a) => a.displayName)).toEqual(['Alice 2', 'Alice']);
    localStorage.setItem('ds_auth_accounts_v1', JSON.stringify([user, { ...user, hash: '' }, null, { email: '' }]));
    expect(loadAuthAccounts()).toEqual([user]);
    localStorage.setItem('ds_auth_accounts_v1', '{"not":"a list"}');
    expect(loadAuthAccounts()).toEqual([]);
    localStorage.setItem('ds_auth_accounts_v1', '{broken');
    expect(loadAuthAccounts()).toEqual([]);
  });

  it('never stores the dev-only profile or a password hash for it', () => {
    expect(DEV_PROFILE.hash).toBe('');
    expect(loadAuthAccounts()).toEqual([]);
  });
});
