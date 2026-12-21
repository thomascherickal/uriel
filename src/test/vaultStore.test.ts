import { describe, expect, it, vi, beforeEach } from 'vitest';
import { DEFAULT_VAULT_PATH, ensureDefaultPersistentVault, parseVaultEnvelope, readDefaultStoreVault, writeDefaultStoreVault } from '../lib/vaultStore';
import { createThomasDefaultState } from '../data/presets';
import type { EncryptedVaultEnvelope } from '../types';

const SAMPLE_ENVELOPE: EncryptedVaultEnvelope = {
  format: 'DSV-VAULT-V1',
  salt: 'c2FsdA==',
  iv: 'aXY=',
  iterations: 310000,
  ciphertext: 'Y2lwaGVy',
  savedAt: '2026-12-01T16:00:00.000Z',
  ownerEmail: 'owner@uriel.local',
};

describe('vaultStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exports default store/vault.dsv path', () => {
    expect(DEFAULT_VAULT_PATH).toBe('store/vault.dsv');
  });

  it('parses a valid DSV-VAULT-V1 envelope', () => {
    const parsed = parseVaultEnvelope(JSON.stringify(SAMPLE_ENVELOPE));
    expect(parsed).toEqual(SAMPLE_ENVELOPE);
  });

  it('throws friendly error for empty 0-byte vault files', () => {
    expect(() => parseVaultEnvelope('')).toThrow(/Vault file is empty/i);
    expect(() => parseVaultEnvelope('   \n  ')).toThrow(/Vault file is empty/i);
  });

  it('throws friendly error for invalid JSON', () => {
    expect(() => parseVaultEnvelope('{bad json')).toThrow(/not valid JSON/i);
  });

  it('throws friendly error for incomplete or wrong format schema', () => {
    expect(() => parseVaultEnvelope(JSON.stringify({ format: 'OTHER' }))).toThrow(/not a Uriel vault/i);
    expect(() => parseVaultEnvelope('null')).toThrow(/not a Uriel vault/i);
    expect(() => parseVaultEnvelope(JSON.stringify({ format: 'DSV-VAULT-V1', salt: 'a' }))).toThrow(/not a Uriel vault/i);
    for (const bad of [{}, { state: {} }, { state: 'x', savedAt: 'T' }, { savedAt: 'T' }]) {
      expect(() => parseVaultEnvelope(JSON.stringify({ format: 'URIEL-VAULT-V2', ...bad }))).toThrow(/incomplete URIEL-VAULT-V2/i);
    }
  });

  it('parses the plain URIEL-VAULT-V2 format', () => {
    const plain = { format: 'URIEL-VAULT-V2', savedAt: 'T', ownerEmail: 'me@uriel.local', state: { theme: 'dark' } };
    expect(parseVaultEnvelope(JSON.stringify(plain))).toEqual(plain);
  });

  it('reads default store vault when /api/vault responds 200', async () => {
    const mockRes = { ok: true, json: async () => ({ exists: true, empty: false, path: 'store/vault.dsv', envelope: SAMPLE_ENVELOPE }) };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockRes));
    const res = await readDefaultStoreVault();
    expect(res?.envelope).toEqual(SAMPLE_ENVELOPE);
  });

  it('returns null on non-ok or network error when reading store vault', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    expect(await readDefaultStoreVault()).toBeNull();

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await readDefaultStoreVault()).toBeNull();
  });

  it('writes default store vault and handles ok, non-ok, and network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    expect(await writeDefaultStoreVault(SAMPLE_ENVELOPE)).toBe(true);

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    expect(await writeDefaultStoreVault(SAMPLE_ENVELOPE)).toBe(false);

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await writeDefaultStoreVault(SAMPLE_ENVELOPE)).toBe(false);
  });

  it('creates a default persistent vault file when none exists and preserves existing ones', async () => {
    const state = createThomasDefaultState();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ exists: true, empty: false, path: 'store/vault.dsv', envelope: SAMPLE_ENVELOPE }) }));
    expect(await ensureDefaultPersistentVault(state, state.profile.email)).toEqual({ created: false, savedAt: SAMPLE_ENVELOPE.savedAt });

    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ exists: true, empty: true, path: 'store/vault.dsv', envelope: null }) })
      .mockResolvedValueOnce({ ok: true }));
    const created = await ensureDefaultPersistentVault(state, state.profile.email);
    expect(created.created).toBe(true);
    const body = JSON.parse((vi.mocked(fetch).mock.calls[1][1] as RequestInit).body as string);
    expect(body).toMatchObject({ format: 'URIEL-VAULT-V2', state: { profile: { email: state.profile.email } } });
  });
});
