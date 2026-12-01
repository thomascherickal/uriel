import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  clearEncryptedVaultFromIndexedDB, loadEncryptedVaultFromIndexedDB,
  loadVaultFromDisk, saveEncryptedVaultToIndexedDB, saveVaultToDisk,
} from '../lib/crypto';

const ENV = {
  format: 'DSV-VAULT-V1' as const, salt: 's', iv: 'i', iterations: 1000,
  ciphertext: 'c', savedAt: '2026-12-01T00:00:00.000Z', ownerEmail: 'a@b.com',
};

function mockIdb(failMode: 'none' | 'open' | 'tx') {
  const map = new Map<string, unknown>();
  return {
    open: () => {
      const req: Record<string, unknown> = {};
      queueMicrotask(() => {
        if (failMode === 'open') { req.error = new Error('open failed'); (req.onerror as (() => void) | undefined)?.(); return; }
        const db = {
          objectStoreNames: { contains: () => false },
          createObjectStore: vi.fn(),
          transaction: () => {
            const tx: Record<string, unknown> = {};
            const s = {
              put: (v: unknown, k: string) => queueMicrotask(() => { if (failMode === 'tx') { tx.error = new Error('put failed'); (tx.onerror as (() => void) | undefined)?.(); } else { map.set(k, v); (tx.oncomplete as (() => void) | undefined)?.(); } }),
              get: (k: string) => { const gr: Record<string, unknown> = {}; queueMicrotask(() => { if (failMode === 'tx') { gr.error = new Error('get failed'); (gr.onerror as (() => void) | undefined)?.(); } else { gr.result = map.get(k); (gr.onsuccess as (() => void) | undefined)?.(); } }); return gr; },
              delete: (k: string) => queueMicrotask(() => { if (failMode === 'tx') { tx.error = new Error('delete failed'); (tx.onerror as (() => void) | undefined)?.(); } else { map.delete(k); (tx.oncomplete as (() => void) | undefined)?.(); } }),
            };
            return Object.assign(tx, { objectStore: () => s });
          },
        };
        req.result = db;
        (req.onupgradeneeded as (() => void) | undefined)?.();
        db.objectStoreNames.contains = () => true;
        (req.onupgradeneeded as (() => void) | undefined)?.();
        (req.onsuccess as (() => void) | undefined)?.();
      });
      return req;
    },
  };
}

describe('crypto IndexedDB & Disk IO', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker;
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker;
  });

  it('saves, loads, and clears IndexedDB vaults and handles errors', async () => {
    vi.stubGlobal('indexedDB', mockIdb('none'));
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toBeNull();
    await saveEncryptedVaultToIndexedDB('a@b.com', ENV);
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toEqual(ENV);
    await clearEncryptedVaultFromIndexedDB('a@b.com');
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toBeNull();

    vi.stubGlobal('indexedDB', mockIdb('tx'));
    await expect(saveEncryptedVaultToIndexedDB('a@b.com', ENV)).rejects.toThrow(/put failed/i);
    await expect(loadEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/get failed/i);
    await expect(clearEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/delete failed/i);

    vi.stubGlobal('indexedDB', mockIdb('open'));
    await expect(loadEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/open failed/i);
  });

  it('saves and loads .dsv files via File System Access API and fallback', async () => {
    expect(await saveVaultToDisk(ENV)).toEqual({ method: 'download', fileName: 'digital-supervisor-vault.dsv' });

    const write = vi.fn().mockResolvedValue(undefined);
    (window as unknown as Record<string, unknown>).showSaveFilePicker = vi.fn().mockResolvedValue({
      name: 'vault.dsv', createWritable: async () => ({ write, close: vi.fn().mockResolvedValue(undefined) }),
    });
    expect(await saveVaultToDisk(ENV, 'vault.dsv')).toEqual({ method: 'fs-access', fileName: 'vault.dsv' });

    (window as unknown as Record<string, unknown>).showOpenFilePicker = vi.fn().mockResolvedValue([
      { getFile: async () => ({ text: async () => JSON.stringify(ENV) }) },
    ]);
    expect(await loadVaultFromDisk()).toEqual(ENV);

    delete (window as unknown as Record<string, unknown>).showOpenFilePicker;
    const orig = document.createElement.bind(document);
    const mockPicker = (files: unknown[]) => vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = orig(tag) as HTMLInputElement;
      if (tag === 'input') el.click = () => { Object.defineProperty(el, 'files', { value: files }); el.onchange?.(new Event('change')); };
      return el;
    });
    mockPicker([{ text: async () => JSON.stringify(ENV) }]);
    expect(await loadVaultFromDisk()).toEqual(ENV);
    mockPicker([{ text: async () => '' }]);
    await expect(loadVaultFromDisk()).rejects.toThrow(/Vault file is empty/i);
    mockPicker([]);
    await expect(loadVaultFromDisk()).rejects.toThrow(/No file selected/i);
  });
});
