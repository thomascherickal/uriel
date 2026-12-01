import { describe, expect, it, vi, beforeEach } from 'vitest';
import { pullVaultFromGist, pushVaultToGist } from '../services/gistSync';
import type { EncryptedVaultEnvelope } from '../types';

const SAMPLE_ENV: EncryptedVaultEnvelope = {
  format: 'DSV-VAULT-V1',
  salt: 'c2FsdA==',
  iv: 'aXY=',
  iterations: 310000,
  ciphertext: 'Y2lwaGVy',
  savedAt: '2026-12-01T16:00:00.000Z',
  ownerEmail: 'thomascherickal@gmail.com',
};

describe('gistSync (ADR-0001)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('pushes a new private Gist and updates an existing Gist', async () => {
    await expect(pushVaultToGist(SAMPLE_ENV, '   ')).rejects.toThrow(/Token/i);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'gist-123', updated_at: '2026-12-01T17:00:00Z' }) })
    );
    const created = await pushVaultToGist(SAMPLE_ENV, 'ghp_test');
    expect(created).toEqual({ gistId: 'gist-123', updatedAt: '2026-12-01T17:00:00Z' });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'gist-123' }) }));
    const updated = await pushVaultToGist(SAMPLE_ENV, 'ghp_test', 'gist-123');
    expect(updated.gistId).toBe('gist-123');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(pushVaultToGist(SAMPLE_ENV, 'ghp_bad')).rejects.toThrow(/HTTP 401/);
  });

  it('pulls and validates an encrypted vault from a private Gist', async () => {
    await expect(pullVaultFromGist('', 'gist-123')).rejects.toThrow(/required/i);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          files: { 'digital-supervisor-vault.dsv': { content: JSON.stringify(SAMPLE_ENV) } },
        }),
      })
    );
    expect(await pullVaultFromGist('ghp_test', 'gist-123')).toEqual(SAMPLE_ENV);

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ files: {} }) }));
    await expect(pullVaultFromGist('ghp_test', 'gist-123')).rejects.toThrow(/does not contain/i);

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    await expect(pullVaultFromGist('ghp_test', 'gist-123')).rejects.toThrow(/HTTP 404/);
  });
});
