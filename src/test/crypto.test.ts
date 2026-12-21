import { describe, expect, it, vi, beforeEach } from 'vitest';
import { decryptVault, DEV_PROFILE, encryptVault, loadLegacyProfileEmails, LOCAL_PROFILE } from '../lib/crypto';
import { createThomasDefaultState } from '../data/presets';

describe('local profile & legacy AES-256-GCM vault reader', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('still decrypts vaults saved by older, password-based versions', async () => {
    const state = createThomasDefaultState();
    const env = await encryptVault(state, 'VaultPass#2026', state.profile.email);
    expect(env.format).toBe('DSV-VAULT-V1');
    expect((await decryptVault(env, 'VaultPass#2026')).profile.email).toBe(state.profile.email);
    await expect(decryptVault({ ...env, format: 'BAD' as 'DSV-VAULT-V1' }, 'VaultPass#2026')).rejects.toThrow(/Unsupported/i);
  }, 15000);

  it('reads the emails of older profiles so their browser vaults can be found', () => {
    expect(loadLegacyProfileEmails()).toEqual([]);
    localStorage.setItem('ds_auth_accounts_v1', JSON.stringify([{ email: 'alice@example.com', hash: 'h' }, null, { email: '' }, { email: 7 }]));
    expect(loadLegacyProfileEmails()).toEqual(['alice@example.com']);
    localStorage.setItem('ds_auth_accounts_v1', '{"not":"a list"}');
    expect(loadLegacyProfileEmails()).toEqual([]);
    localStorage.setItem('ds_auth_accounts_v1', '{broken');
    expect(loadLegacyProfileEmails()).toEqual([]);
  });

  it('uses fixed local and dev profiles with no password hash', () => {
    expect(LOCAL_PROFILE.hash).toBe('');
    expect(DEV_PROFILE.hash).toBe('');
    expect(DEV_PROFILE.email).not.toBe(LOCAL_PROFILE.email);
  });
});
