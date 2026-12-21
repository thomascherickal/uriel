import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const m = vi.hoisted(() => ({ decrypt: vi.fn(), loadIdb: vi.fn(), loadDisk: vi.fn(), ensure: vi.fn(), readStore: vi.fn() }));
vi.mock('../../lib/crypto', () => ({
  DEV_PROFILE: { email: 'owner@uriel.local' }, DEV_SESSION_PASSWORD: 'dev-creator-session',
  decryptVault: m.decrypt, loadEncryptedVaultFromIndexedDB: m.loadIdb, loadVaultFromDisk: m.loadDisk,
}));
vi.mock('../../lib/vaultStore', () => ({ ensureDefaultPersistentVault: m.ensure, readDefaultStoreVault: m.readStore }));

import { useVaultReload } from '../../hooks/useVaultReload';
import { createBlankSupervisorState } from '../../data/presets';
import type { AuthRecord } from '../../types';

const auth = { email: 'a@x.io' } as AuthRecord;
function setup() {
  const fns = { setState: vi.fn(), setScreen: vi.fn(), setSaved: vi.fn(), flash: vi.fn() };
  const hook = renderHook(() => useVaultReload(fns.setState, fns.setScreen, fns.setSaved, fns.flash));
  return { ...hook, ...fns };
}

describe('useVaultReload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.ensure.mockResolvedValue({ created: true, savedAt: 'S' });
    m.readStore.mockResolvedValue({ empty: false, envelope: { savedAt: 'E' } });
    m.loadIdb.mockResolvedValue({ savedAt: 'I' }); m.loadDisk.mockResolvedValue({ savedAt: 'D' }); m.decrypt.mockResolvedValue(createBlankSupervisorState());
  });

  it('creates a vault for a new user, tolerating a failed creation', async () => {
    const a = setup();
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', true));
    expect(a.setScreen).toHaveBeenCalledWith('wizard');
    m.ensure.mockResolvedValueOnce({ created: false });
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', true));
    m.ensure.mockRejectedValueOnce(new Error('x'));
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', true));
    expect(a.flash).toHaveBeenCalledTimes(1);
  });

  it('offers reload for existing users based on available sources', async () => {
    const a = setup();
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current).toMatchObject({ showReloadModal: true, hasStoreVault: true, hasIdbVault: true, storedSavedAt: 'E' });
    m.readStore.mockResolvedValue({ empty: true });
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current).toMatchObject({ hasStoreVault: false, storedSavedAt: 'I' });
    m.readStore.mockResolvedValue(null);
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current.storedSavedAt).toBe('I');
    m.loadIdb.mockResolvedValue(null);
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current).toMatchObject({ hasStoreVault: false, hasIdbVault: false, storedSavedAt: null });
    m.readStore.mockResolvedValue({ empty: false, envelope: {} });
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current.storedSavedAt).toBeNull();
    m.readStore.mockResolvedValue({ empty: true });
    await act(() => a.result.current.approveReload('store'));
    m.readStore.mockRejectedValue(new Error('x')); m.loadIdb.mockRejectedValue(new Error('y'));
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    expect(a.result.current.showReloadModal).toBe(true);
  });

  it('approves reloads from each source and handles failures', async () => {
    const a = setup();
    await act(() => a.result.current.approveReload('store'));
    expect(a.setState).not.toHaveBeenCalled();
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    const approve = (src: 'store' | 'idb' | 'disk') => act(() => a.result.current.approveReload(src));
    await approve('store'); await approve('idb'); await approve('disk');
    expect(a.setState).toHaveBeenCalledTimes(3);
    m.readStore.mockResolvedValue(null);
    await act(() => a.result.current.approveReload('store'));
    expect(a.result.current.showReloadModal).toBe(false);
    m.loadIdb.mockResolvedValue(null);
    await act(() => a.result.current.approveReload('idb')); m.loadDisk.mockResolvedValueOnce(null); await approve('disk');
    m.loadIdb.mockResolvedValue({ savedAt: 'I' });
    m.decrypt.mockRejectedValueOnce(new Error('wrong pw'));
    await act(() => a.result.current.approveReload('idb'));
    expect(a.result.current.reloadError).toBe('wrong pw');
    m.decrypt.mockRejectedValueOnce(5); await act(() => a.result.current.approveReload('idb'));
    expect(a.result.current.reloadError).toBe('Decryption failed.');
  });

  it('creates a vault on demand, reports errors, and locks', async () => {
    const a = setup();
    await act(() => a.result.current.approveCreateVault());
    expect(a.setScreen).not.toHaveBeenCalled();
    await act(() => a.result.current.handleAuthenticated(auth, 'pw', false));
    await act(() => a.result.current.approveCreateVault());
    expect(a.setScreen).toHaveBeenCalledWith('wizard');
    m.ensure.mockRejectedValueOnce(new Error('disk')); await act(() => a.result.current.approveCreateVault());
    expect(a.result.current.reloadError).toBe('disk');
    m.ensure.mockRejectedValueOnce(0); await act(() => a.result.current.approveCreateVault());
    expect(a.result.current.reloadError).toBe('Failed to create file vault.');
    act(() => { a.result.current.setShowReloadModal(true); a.result.current.lockVault(); });
    expect(a.result.current.account).toBeNull();
  });
});
