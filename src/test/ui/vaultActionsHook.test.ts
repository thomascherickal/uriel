import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  open: vi.fn(), saveIdb: vi.fn(), loadIdb: vi.fn(), saveDisk: vi.fn(), loadDisk: vi.fn(), readStore: vi.fn(), writeStore: vi.fn(),
}));
vi.mock('../../lib/crypto', () => ({
  saveEncryptedVaultToIndexedDB: m.saveIdb, loadEncryptedVaultFromIndexedDB: m.loadIdb,
  saveVaultToDisk: m.saveDisk, loadVaultFromDisk: m.loadDisk,
}));
vi.mock('../../lib/vaultStore', () => ({ readDefaultStoreVault: m.readStore, writeDefaultStoreVault: m.writeStore }));
vi.mock('../../lib/vaultFormat', async (orig) => ({ ...(await orig<typeof import('../../lib/vaultFormat')>()), openVault: m.open }));
vi.mock('../../services/gistSync', () => ({ pushVaultToGist: vi.fn(), pullVaultFromGist: vi.fn() }));

import { createVaultActionHandlers } from '../../hooks/useVaultActions';
import { createThomasDefaultState } from '../../data/presets';
import type { AuthRecord } from '../../types';

const owner = { email: 'o@x.io' } as AuthRecord;
const env = { savedAt: 'T0' };

function setup(legacyPassword: string | null = null) {
  const state = createThomasDefaultState();
  const setState = vi.fn(); const setSaved = vi.fn(); const flash = vi.fn();
  const h = createVaultActionHandlers({ account: owner, legacyPassword, state, setState, setLastSavedAt: setSaved, flashStatus: flash });
  return { h, setState, setSaved, flash, state };
}

describe('createVaultActionHandlers (plain vault)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.open.mockResolvedValue(createThomasDefaultState()); m.saveIdb.mockResolvedValue(undefined);
    m.writeStore.mockResolvedValue(true); m.readStore.mockResolvedValue({ empty: false, envelope: env });
    m.loadIdb.mockResolvedValue(env); m.loadDisk.mockResolvedValue(env);
    m.saveDisk.mockResolvedValue({ fileName: 'vault.dsv' });
  });

  it('saves plain JSON to store, falls back to browser, and reports errors', async () => {
    const a = setup(); await a.h.saveSlice('habits');
    expect(a.flash).toHaveBeenCalledWith(expect.stringContaining('store/vault.dsv'));
    expect(m.writeStore.mock.calls[0][0]).toMatchObject({ format: 'URIEL-VAULT-V2', ownerEmail: 'o@x.io' });
    m.writeStore.mockResolvedValue(false);
    const b = setup(); await b.h.saveSlice('habits');
    expect(b.flash).toHaveBeenCalledWith(expect.stringContaining('browser vault'));
    m.saveIdb.mockRejectedValueOnce(new Error('boom')); const c = setup(); await c.h.saveSlice('habits');
    expect(c.flash).toHaveBeenCalledWith('boom');
    m.saveIdb.mockRejectedValueOnce('x'); const d = setup(); await d.h.saveSlice('habits');
    expect(d.flash).toHaveBeenCalledWith('Save failed');
  });

  it('loads slices from store or idb, passing any legacy password, and reports problems', async () => {
    const a = setup('old'); await a.h.loadSlice('habits'); a.setState.mock.calls[0][0](createThomasDefaultState());
    expect(m.open).toHaveBeenCalledWith(env, 'old');
    m.readStore.mockResolvedValue({ empty: true }); const b = setup(); await b.h.loadSlice('habits');
    expect(m.loadIdb).toHaveBeenCalled();
    m.readStore.mockResolvedValue(null); m.loadIdb.mockResolvedValue(null);
    const c = setup(); await c.h.loadSlice('habits'); expect(c.flash).toHaveBeenCalledWith('No saved snapshot yet');
    m.loadIdb.mockResolvedValue(env); m.open.mockRejectedValueOnce(new Error('bad'));
    const d = setup(); await d.h.loadSlice('habits'); expect(d.flash).toHaveBeenCalledWith('Could not open saved slice');
  });

  it('resets slices, tolerating save errors', async () => {
    const a = setup(); await a.h.resetSlice('habits'); expect(a.setSaved).toHaveBeenCalled();
    m.saveIdb.mockRejectedValueOnce(new Error('x'));
    const b = setup(); await b.h.resetSlice('habits'); expect(b.flash).toHaveBeenCalledWith('Reset habits to defaults');
    expect(b.setSaved).not.toHaveBeenCalled();
  });

  it('exports and imports disk vaults (replace and merge) with errors', async () => {
    const a = setup(); await a.h.exportDisk(); expect(a.flash).toHaveBeenCalledWith('Written to disk (vault.dsv)');
    m.saveDisk.mockRejectedValueOnce(new Error('cancel')); const b = setup(); await b.h.exportDisk();
    expect(b.flash).toHaveBeenCalledWith('cancel');
    m.saveDisk.mockRejectedValueOnce(1); const b2 = setup(); await b2.h.exportDisk(); expect(b2.flash).toHaveBeenCalledWith('Export cancelled');
    const c = setup(); await c.h.importDisk(); await c.h.importDisk(true);
    const fn = c.setState.mock.calls[1][0]; expect(fn(createThomasDefaultState())).toBeTruthy();
    expect(c.setState.mock.calls[0][0](1)).toBeTruthy();
    m.loadDisk.mockRejectedValueOnce(new Error('nofile')); const d = setup(); await d.h.importDisk();
    expect(d.flash).toHaveBeenCalledWith('nofile');
    m.loadDisk.mockRejectedValueOnce(1); const e = setup(); await e.h.importDisk(); expect(e.flash).toHaveBeenCalledWith('Disk import failed');
  });
});
