import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBlankSupervisorState } from '../../data/presets';
import { installNativeDownloads, isNativeApp } from '../../lib/nativeVault';
import { readDefaultStoreVault, writeDefaultStoreVault } from '../../lib/vaultStore';
import { packVault } from '../../lib/vaultFormat';

const m = vi.hoisted(() => ({ invoke: vi.fn(), native: false }));
vi.mock('@tauri-apps/api/core', () => ({ invoke: m.invoke, isTauri: () => m.native }));

const settle = () => new Promise((r) => setTimeout(r, 0));
const click = (href: string, download = 'a.txt') => {
  const a = document.body.appendChild(document.createElement('a'));
  a.href = href; a.download = download; a.click(); a.remove();
};

afterEach(() => { m.native = false; vi.unstubAllGlobals(); m.invoke.mockReset(); });

describe('native vault file', () => {
  it('reads and writes the plain text vault', async () => {
    expect(isNativeApp()).toBe(false);
    m.native = true;
    const env = packVault(createBlankSupervisorState(), 'a@b.c');
    m.invoke.mockResolvedValueOnce(['/data/vault.dsv', '']);
    expect(await readDefaultStoreVault()).toMatchObject({ empty: true, envelope: null });
    m.invoke.mockResolvedValueOnce(['/data/vault.dsv', JSON.stringify(env)]);
    expect((await readDefaultStoreVault())?.envelope?.savedAt).toBe(env.savedAt);
    expect(await writeDefaultStoreVault(env)).toBe(true);
    expect(m.invoke).toHaveBeenLastCalledWith('write_vault', { contents: JSON.stringify(env, null, 2) });
    m.invoke.mockRejectedValue(new Error('disk'));
    expect(await readDefaultStoreVault()).toBeNull();
    expect(await writeDefaultStoreVault(env)).toBe(false);
  });

  it('saves download links as files and reports the result', async () => {
    const alert = vi.fn();
    vi.stubGlobal('alert', alert);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ text: async () => 'body' }));
    const remove = installNativeDownloads();
    click('https://example.com/x');
    document.body.click();
    expect(fetch).not.toHaveBeenCalled();
    m.invoke.mockResolvedValueOnce('/dl/a.txt');
    click('blob:one');
    await settle();
    expect(m.invoke).toHaveBeenCalledWith('export_file', { name: 'a.txt', contents: 'body' });
    expect(alert).toHaveBeenCalledWith('Saved to /dl/a.txt');
    m.invoke.mockRejectedValueOnce('full');
    click('blob:two');
    await settle();
    expect(alert).toHaveBeenLastCalledWith('Could not save a.txt: full');
    remove();
  });
});
