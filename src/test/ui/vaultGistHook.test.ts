import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ open: vi.fn(), push: vi.fn(), pull: vi.fn() }));
vi.mock('../../lib/vaultFormat', async (orig) => ({ ...(await orig<typeof import('../../lib/vaultFormat')>()), openVault: m.open }));
vi.mock('../../services/gistSync', () => ({ pushVaultToGist: m.push, pullVaultFromGist: m.pull }));

import { createVaultActionHandlers } from '../../hooks/useVaultActions';
import { createThomasDefaultState } from '../../data/presets';
import type { AuthRecord, SupervisorState } from '../../types';

const owner = { email: 'o@x.io' } as AuthRecord;
function withKeys(): SupervisorState {
  const s = createThomasDefaultState();
  return { ...s, aiProviders: s.aiProviders.map((p, i) => ({ ...p, apiKey: i === 0 ? 'sk-local' : '' })) };
}

function setup(gist?: boolean) {
  const state = { ...withKeys(), gistSync: gist ? { gistId: 'g1', githubToken: 't', lastSyncedAt: null } : undefined };
  const setState = vi.fn(); const flash = vi.fn();
  const h = createVaultActionHandlers({ account: owner, legacyPassword: null, state, setState, setLastSavedAt: vi.fn(), flashStatus: flash });
  return { h, setState, flash, state };
}

describe('Gist sync handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.open.mockResolvedValue(createThomasDefaultState());
    m.push.mockResolvedValue({ gistId: 'abcdefghijk', updatedAt: 'U' }); m.pull.mockResolvedValue({});
  });

  it('pushes a copy with every key and token removed', async () => {
    const a = setup(true); await a.h.pushGist();
    const sent = m.push.mock.calls[0][0];
    expect(sent.format).toBe('URIEL-VAULT-V2');
    expect(JSON.stringify(sent)).not.toContain('sk-local');
    expect(sent.state.gistSync.githubToken).toBe('');
    expect(m.push.mock.calls[0].slice(1)).toEqual(['t', 'g1']);
    expect(a.flash).toHaveBeenCalledWith(expect.stringContaining('abcdefgh'));
    expect(a.setState.mock.calls[0][0]({}).gistSync.gistId).toBe('abcdefghijk');
    const b = setup(); await b.h.pushGist(); expect(m.push.mock.calls[1].slice(1)).toEqual(['', '']);
  });

  it('reports push and pull failures (Error and non-Error)', async () => {
    m.push.mockRejectedValueOnce(new Error('p')); const a = setup(); await a.h.pushGist(); expect(a.flash).toHaveBeenCalledWith('p');
    m.push.mockRejectedValueOnce(0); const b = setup(); await b.h.pushGist(); expect(b.flash).toHaveBeenCalledWith('Gist push failed');
    m.pull.mockRejectedValueOnce(new Error('q')); const c = setup(); await c.h.pullAndMergeGist(); expect(c.flash).toHaveBeenCalledWith('q');
    m.pull.mockRejectedValueOnce(0); const d = setup(); await d.h.pullAndMergeGist(); expect(d.flash).toHaveBeenCalledWith('Gist pull failed');
  });

  it('pulls, merges and keeps the keys this device already has', async () => {
    const a = setup(true); await a.h.pullAndMergeGist();
    const merged = a.setState.mock.calls[0][0](a.state) as SupervisorState;
    expect(merged.gistSync?.lastSyncedAt).toBeTruthy();
    expect(merged.aiProviders[0].apiKey).toBe('sk-local');
    const b = setup(); await b.h.pullAndMergeGist(); expect(b.flash).toHaveBeenCalledWith(expect.stringContaining('Pulled'));
  });
});
