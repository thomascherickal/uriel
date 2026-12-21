import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ readStore: vi.fn(), loadIdb: vi.fn(), legacy: vi.fn() }));
vi.mock('../../lib/vaultStore', () => ({ readDefaultStoreVault: m.readStore }));
vi.mock('../../lib/crypto', () => ({ loadEncryptedVaultFromIndexedDB: m.loadIdb, loadLegacyProfileEmails: m.legacy }));

import { discoverVaults } from '../../hooks/vaultDiscovery';

describe('discoverVaults', () => {
  beforeEach(() => { vi.clearAllMocks(); m.legacy.mockReturnValue([]); });

  it('finds store/vault.dsv and this profile browser vault', async () => {
    m.readStore.mockResolvedValue({ empty: false, envelope: { savedAt: 'S' } });
    m.loadIdb.mockResolvedValue({ savedAt: 'I' });
    expect(await discoverVaults('me@uriel.local')).toEqual({ storeEnvelope: { savedAt: 'S' }, idbEnvelope: { savedAt: 'I' }, idbEmail: 'me@uriel.local' });
  });

  it('falls back to an older profile browser vault and skips empty or failing sources', async () => {
    m.readStore.mockResolvedValue({ empty: true, envelope: null });
    m.legacy.mockReturnValue(['ME@uriel.local', 'old@x.io']);
    m.loadIdb.mockImplementation(async (email: string) => (email === 'old@x.io' ? { savedAt: 'O' } : Promise.reject(new Error('x'))));
    expect(await discoverVaults('me@uriel.local')).toEqual({ storeEnvelope: null, idbEnvelope: { savedAt: 'O' }, idbEmail: 'old@x.io' });
    expect(m.loadIdb).toHaveBeenCalledTimes(2);
  });

  it('reports nothing when no vault exists anywhere', async () => {
    m.readStore.mockRejectedValue(new Error('offline'));
    m.loadIdb.mockResolvedValue(null);
    expect(await discoverVaults('me@uriel.local')).toEqual({ storeEnvelope: null, idbEnvelope: null, idbEmail: null });
  });
});
