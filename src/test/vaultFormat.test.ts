import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { isLegacyVault, keepLocalSecrets, packVault, VAULT_FORMAT, withoutSecrets } from '../lib/vaultFormat';
import type { SupervisorState } from '../types';

function withSecrets(): SupervisorState {
  const s = createThomasDefaultState();
  return {
    ...s,
    aiProviders: s.aiProviders.map((p, i) => ({ ...p, apiKey: i === 0 ? 'sk-ai' : '' })),
    mcpConnectors: s.mcpConnectors.map((c, i) => ({ ...c, apiKey: i === 0 ? 'mcp-key' : '' })),
    gistSync: { gistId: 'g', githubToken: 'ghp_x', lastSyncedAt: null },
  };
}

describe('plain vault format (ADR-0006)', () => {
  it('packs state as readable JSON with a save time', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-21T10:00:00Z'));
    const env = packVault(createThomasDefaultState(), 'me@uriel.local');
    vi.useRealTimers();
    expect(env).toMatchObject({ format: VAULT_FORMAT, savedAt: '2026-12-21T10:00:00.000Z', ownerEmail: 'me@uriel.local' });
    expect(isLegacyVault(env)).toBe(false);
  });

  it('removes every key and token before anything leaves the device', () => {
    const clean = withoutSecrets(withSecrets());
    const text = JSON.stringify(clean);
    for (const secret of ['sk-ai', 'mcp-key', 'ghp_x']) expect(text).not.toContain(secret);
    expect(clean.gistSync?.gistId).toBe('g');
    expect(withoutSecrets({ ...withSecrets(), gistSync: undefined }).gistSync).toBeUndefined();
  });

  it('puts this device keys back after merging a secret-free copy, keeping any newer key', () => {
    const local = withSecrets();
    const merged = withoutSecrets(local);
    merged.aiProviders[1] = { ...merged.aiProviders[1], apiKey: 'sk-new' };
    merged.aiProviders.push({ ...merged.aiProviders[0], id: 'brand-new' as never, apiKey: '' });
    merged.mcpConnectors.push({ ...merged.mcpConnectors[0], id: 'brand-new-mcp', apiKey: '' });
    const restored = keepLocalSecrets(merged, local);
    expect(restored.aiProviders[0].apiKey).toBe('sk-ai');
    expect(restored.aiProviders[1].apiKey).toBe('sk-new');
    expect(restored.aiProviders.at(-1)?.apiKey).toBe('');
    expect(restored.mcpConnectors[0].apiKey).toBe('mcp-key');
    expect(restored.mcpConnectors.at(-1)?.apiKey).toBe('');
  });
});
