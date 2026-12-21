import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ encryptVault: vi.fn(), decryptVault: vi.fn(), push: vi.fn(), pull: vi.fn() }));
vi.mock('../../lib/crypto', () => ({ encryptVault: m.encryptVault, decryptVault: m.decryptVault }));
vi.mock('../../services/gistSync', () => ({ pushVaultToGist: m.push, pullVaultFromGist: m.pull }));

import { createVaultActionHandlers } from '../../hooks/useVaultActions';
import { createThomasDefaultState } from '../../data/presets';
import type { AuthRecord } from '../../types';

const owner = { email: 'o@x.io' } as AuthRecord;
const oldProfile = { email: 'e@x.io', createdAt: '2000-01-01T00:00:00Z' } as AuthRecord;

function setup(account: AuthRecord | null, gist?: boolean) {
  const state = { ...createThomasDefaultState(), gistSync: gist ? { gistId: 'g1', githubToken: 't', lastSyncedAt: null } : undefined };
  const setState = vi.fn(); const flash = vi.fn();
  const h = createVaultActionHandlers({ account, sessionPassword: 'pw', state, setState, setLastSavedAt: vi.fn(), flashStatus: flash });
  return { h, setState, flash };
}

describe('Gist sync handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.encryptVault.mockResolvedValue({}); m.decryptVault.mockResolvedValue(createThomasDefaultState());
    m.push.mockResolvedValue({ gistId: 'abcdefghijk', updatedAt: 'U' }); m.pull.mockResolvedValue({});
  });

  it('pushes with and without existing config and updates state', async () => {
    const a = setup(owner, true); await a.h.pushGist();
    expect(a.flash).toHaveBeenCalledWith(expect.stringContaining('abcdefgh'));
    expect(a.setState.mock.calls[0][0]({}).gistSync.gistId).toBe('abcdefghijk');
    const b = setup(owner); await b.h.pushGist(); expect(m.push).toHaveBeenLastCalledWith({}, '', '');
  });

  it('reports push and pull failures (Error and non-Error)', async () => {
    m.push.mockRejectedValueOnce(new Error('p')); const a = setup(owner); await a.h.pushGist(); expect(a.flash).toHaveBeenCalledWith('p');
    m.push.mockRejectedValueOnce(0); const b = setup(owner); await b.h.pushGist(); expect(b.flash).toHaveBeenCalledWith('Gist push failed');
    m.pull.mockRejectedValueOnce(new Error('q')); const c = setup(owner); await c.h.pullAndMergeGist(); expect(c.flash).toHaveBeenCalledWith('q');
    m.pull.mockRejectedValueOnce(0); const d = setup(owner); await d.h.pullAndMergeGist(); expect(d.flash).toHaveBeenCalledWith('Gist pull failed');
  });

  it('pulls and merges with and without config', async () => {
    const a = setup(owner, true); await a.h.pullAndMergeGist();
    expect(a.setState.mock.calls[0][0](createThomasDefaultState()).gistSync.lastSyncedAt).toBeTruthy();
    const b = setup(owner); await b.h.pullAndMergeGist(); expect(b.flash).toHaveBeenCalledWith(expect.stringContaining('Pulled'));
  });

  it('syncs for every profile however old, and needs a profile only to push', async () => {
    const a = setup(oldProfile); await a.h.pushGist(); await a.h.pullAndMergeGist();
    expect(m.push).toHaveBeenCalled();
    expect(a.flash).not.toHaveBeenCalledWith(expect.stringMatching(/trial|upgrade|paypal/i));
    m.push.mockClear();
    const b = setup(null); await b.h.pushGist(); await b.h.pullAndMergeGist();
    expect(m.push).not.toHaveBeenCalled();
    expect(m.pull).toHaveBeenCalled();
  });
});
