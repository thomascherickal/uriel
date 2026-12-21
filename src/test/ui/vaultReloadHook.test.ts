import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const m = vi.hoisted(() => ({ open: vi.fn(), discover: vi.fn(), loadDisk: vi.fn(), ensure: vi.fn(), writeStore: vi.fn(), saveIdb: vi.fn() }));
vi.mock('../../lib/crypto', () => ({
  DEV_PROFILE: { email: 'owner@uriel.local' }, DEV_SESSION_PASSWORD: 'dev-creator-session', LOCAL_PROFILE: { email: 'me@uriel.local' },
  loadVaultFromDisk: m.loadDisk, saveEncryptedVaultToIndexedDB: m.saveIdb,
}));
vi.mock('../../lib/vaultStore', () => ({ ensureDefaultPersistentVault: m.ensure, writeDefaultStoreVault: m.writeStore }));
vi.mock('../../hooks/vaultDiscovery', () => ({ discoverVaults: m.discover }));
vi.mock('../../lib/vaultFormat', async (orig) => ({ ...(await orig<typeof import('../../lib/vaultFormat')>()), openVault: m.open }));

import { useVaultReload } from '../../hooks/useVaultReload';
import { createBlankSupervisorState } from '../../data/presets';
import { LEGACY_PASSWORD_NEEDED } from '../../lib/vaultFormat';

const plain = (savedAt: string) => ({ format: 'URIEL-VAULT-V2', savedAt, ownerEmail: 'me@uriel.local', state: {} });
const legacy = { format: 'DSV-VAULT-V1', savedAt: 'L' };
function setup() {
  const fns = { setState: vi.fn(), setScreen: vi.fn(), setSaved: vi.fn(), flash: vi.fn() };
  const hook = renderHook(() => useVaultReload(fns.setState, fns.setScreen, fns.setSaved, fns.flash));
  return { ...hook, ...fns };
}

describe('useVaultReload (no password gate)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.ensure.mockResolvedValue({ created: true, savedAt: 'S' });
    m.discover.mockResolvedValue({ storeEnvelope: plain('E'), idbEnvelope: plain('I'), idbEmail: 'me@uriel.local' });
    m.loadDisk.mockResolvedValue(plain('D')); m.open.mockResolvedValue(createBlankSupervisorState());
    m.writeStore.mockResolvedValue(true); m.saveIdb.mockResolvedValue(undefined);
  });

  it('waits for the splash, then starts fresh when nothing is saved', async () => {
    const a = setup();
    expect(a.result.current).toMatchObject({ started: false, account: { email: 'me@uriel.local' }, legacyPassword: null });
    m.discover.mockResolvedValue({ storeEnvelope: null, idbEnvelope: null, idbEmail: null });
    await act(() => a.result.current.start());
    expect(a.result.current.started).toBe(true);
    expect(a.setScreen).toHaveBeenCalledWith('wizard');
    expect(a.flash).toHaveBeenCalledTimes(1);
    m.ensure.mockResolvedValueOnce({ created: false }); await act(() => a.result.current.start());
    m.ensure.mockRejectedValueOnce(new Error('x')); await act(() => a.result.current.start());
    expect(a.flash).toHaveBeenCalledTimes(1);
  });

  it('asks before reloading what it finds', async () => {
    const a = setup();
    await act(() => a.result.current.start());
    expect(a.result.current).toMatchObject({ showReloadModal: true, hasStoreVault: true, hasIdbVault: true, storedSavedAt: 'E' });
    m.discover.mockResolvedValue({ storeEnvelope: null, idbEnvelope: plain('I'), idbEmail: 'old@x.io' });
    await act(() => a.result.current.start());
    expect(a.result.current).toMatchObject({ hasStoreVault: false, storedSavedAt: 'I' });
    act(() => a.result.current.showSplash());
    expect(a.result.current).toMatchObject({ started: false, showReloadModal: false });
  });

  it('reloads plain vaults from each source', async () => {
    const a = setup();
    await act(() => a.result.current.start());
    await act(() => a.result.current.approveReload('store')); await act(() => a.result.current.approveReload('idb')); await act(() => a.result.current.approveReload('disk'));
    expect(a.setState).toHaveBeenCalledTimes(3);
    expect(m.writeStore).not.toHaveBeenCalled();
    m.loadDisk.mockResolvedValueOnce(null); await act(() => a.result.current.approveReload('disk'));
    expect(a.result.current.showReloadModal).toBe(false);
  });

  it('opens an older encrypted vault with its password and saves it as plain JSON', async () => {
    const a = setup();
    m.discover.mockResolvedValue({ storeEnvelope: legacy, idbEnvelope: null, idbEmail: null });
    await act(() => a.result.current.start());
    m.open.mockRejectedValueOnce(new Error(LEGACY_PASSWORD_NEEDED));
    await act(() => a.result.current.approveReload('store'));
    expect(a.result.current).toMatchObject({ needsLegacyPassword: true, showReloadModal: true });
    await act(() => a.result.current.approveReload('store', 'old-pw'));
    expect(m.open).toHaveBeenLastCalledWith(legacy, 'old-pw');
    expect(m.writeStore).toHaveBeenCalledWith(expect.objectContaining({ format: 'URIEL-VAULT-V2' }));
    expect(a.result.current.legacyPassword).toBe('old-pw');
    m.saveIdb.mockRejectedValueOnce(new Error('idb')); await act(() => a.result.current.approveReload('store'));
    expect(m.open).toHaveBeenLastCalledWith(legacy, 'old-pw');
    expect(a.result.current.reloadError).toBeNull();
    m.open.mockRejectedValueOnce(5); await act(() => a.result.current.approveReload('store'));
    expect(a.result.current).toMatchObject({ reloadError: 'Could not open that vault.', needsLegacyPassword: false });
  });

  it('creates a vault on demand and reports errors', async () => {
    const a = setup();
    await act(() => a.result.current.approveCreateVault());
    expect(a.setScreen).toHaveBeenCalledWith('wizard');
    m.ensure.mockRejectedValueOnce(new Error('disk')); await act(() => a.result.current.approveCreateVault());
    expect(a.result.current.reloadError).toBe('disk');
    m.ensure.mockRejectedValueOnce(0); await act(() => a.result.current.approveCreateVault());
    expect(a.result.current.reloadError).toBe('Failed to create file vault.');
  });
});
