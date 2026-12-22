import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAccount, signIn } from '../../lib/accounts/accounts';
import { findPlainData, migratePlainData } from '../../lib/accounts/migrate';
import { sealIfProtected, unseal } from '../../lib/accounts/sealed';
import { lockAndReload, requireSignIn } from '../../lib/accounts/session';
import { writeSignedInVault } from '../../lib/accounts/userVault';
import { loadEncryptedVaultFromIndexedDB, saveEncryptedVaultToIndexedDB } from '../../lib/crypto/indexedDb';
import { parseVaultEnvelope, readDefaultStoreVault, writeDefaultStoreVault } from '../../lib/vaultStore';
import { openVault, packVault } from '../../lib/vaultFormat';
import { createBlankSupervisorState } from '../../data/presets';
import type { SealedVaultEnvelope } from '../../types';
import { resetDevice, useFakeDevice } from './memory';

afterEach(resetDevice);
const plain = (theme: 'dark' | 'light', at = '2026-01-01') => ({ ...packVault({ ...createBlankSupervisorState(), theme }, 'me@uriel.local'), savedAt: at });

describe('encrypted vault', () => {
  it('saves encrypted and reads back for the signed-in user', async () => {
    const device = useFakeDevice();
    requireSignIn();
    expect(await writeDefaultStoreVault(plain('light'))).toBe(false);
    await createAccount('a@b.co', '12345678');
    expect((await readDefaultStoreVault())?.empty).toBe(true);
    expect(await writeDefaultStoreVault(plain('light'))).toBe(true);
    const onDisk = [...device.files.entries()].find(([k]) => k.endsWith('vault.dsv'))![1];
    expect(onDisk).toContain('URIEL-VAULT-V3');
    expect(onDisk).not.toContain('"theme"');
    const read = await readDefaultStoreVault();
    expect(read?.envelope && (await openVault(read.envelope)).theme).toBe('light');
    await saveEncryptedVaultToIndexedDB('me@uriel.local', plain('dark'));
    expect(await loadEncryptedVaultFromIndexedDB('me@uriel.local')).toBeNull();
    await expect(writeSignedInVault(parseVaultEnvelope(onDisk))).rejects.toThrow('Only open vaults');
    expect(() => parseVaultEnvelope('{"format":"URIEL-VAULT-V3"}')).toThrow('incomplete');
  });
  it('opens a file from another device with that device\'s PIN', async () => {
    useFakeDevice();
    requireSignIn();
    await createAccount('a@b.co', '12345678');
    const file = (await sealIfProtected(plain('light'))) as SealedVaultEnvelope;
    expect(await sealIfProtected(file)).toBe(file);
    expect((await openVault(file)).theme).toBe('light');
    await createAccount('c@d.co', '56785678');
    const ask = vi.fn().mockReturnValueOnce(null).mockReturnValueOnce('0000').mockReturnValueOnce('12345678');
    vi.stubGlobal('prompt', ask);
    await expect(unseal(file)).rejects.toThrow('PIN is needed');
    await expect(unseal(file)).rejects.toThrow('did not open');
    expect((await unseal(file)).theme).toBe('light');
  });
  it('moves the newest plain data into the first user and deletes the rest', async () => {
    const device = useFakeDevice();
    device.files.set('/api/vault', JSON.stringify(plain('dark', '2026-01-01')));
    await saveEncryptedVaultToIndexedDB('me@uriel.local', plain('light', '2026-02-01'));
    const found = await findPlainData();
    expect(found.browserKeys).toEqual(['me@uriel.local']);
    requireSignIn();
    await createAccount('a@b.co', '12345678');
    await migratePlainData(found);
    expect(device.files.has('/api/vault')).toBe(false);
    expect(device.stores.get('digital-supervisor-vault-db')!.size).toBe(0);
    const read = await readDefaultStoreVault();
    expect(read?.envelope && (await openVault(read.envelope)).theme).toBe('light');
    await migratePlainData({ newest: null, browserKeys: [] });
    device.fetch.mockImplementationOnce(async () => new Response('', { status: 500 }));
    vi.stubGlobal('indexedDB', undefined);
    await expect(migratePlainData(found)).rejects.toThrow(Error);
  }, 20_000);
  it('lets a save finish, then reloads to lock', async () => {
    useFakeDevice();
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    await lockAndReload();
    expect(reload).toHaveBeenCalled();
    await signIn('x@y.co', '11111111').catch(() => undefined);
  });
});
