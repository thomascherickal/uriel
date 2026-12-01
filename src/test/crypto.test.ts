import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  clearEncryptedVaultFromIndexedDB,
  decryptVault,
  DEFAULT_OWNER_AUTH,
  encryptVault,
  generatePayPalLicenseKey,
  hashPassword,
  loadAuthAccounts,
  loadEncryptedVaultFromIndexedDB,
  loadVaultFromDisk,
  saveAuthAccount,
  saveEncryptedVaultToIndexedDB,
  saveVaultToDisk,
  validateLicenseKey,
  verifyPassword,
} from '../lib/crypto';
import { createThomasDefaultState } from '../data/presets';
import type { AuthRecord } from '../types';

function createMockIndexedDb(failMode: 'none' | 'open' | 'tx' = 'none') {
  const store = new Map<string, unknown>();
  return {
    open: () => {
      const req: Record<string, unknown> = {};
      queueMicrotask(() => {
        if (failMode === 'open') {
          req.error = new Error('open failed');
          (req.onerror as (() => void) | undefined)?.();
          return;
        }
        const db = {
          objectStoreNames: { contains: () => false },
          createObjectStore: vi.fn(),
          transaction: () => {
            const tx: Record<string, unknown> = {};
            const objStore = {
              put: (val: unknown, key: string) => {
                queueMicrotask(() => {
                  if (failMode === 'tx') {
                    tx.error = new Error('put failed');
                    (tx.onerror as (() => void) | undefined)?.();
                  } else {
                    store.set(key, val);
                    (tx.oncomplete as (() => void) | undefined)?.();
                  }
                });
              },
              get: (key: string) => {
                const getReq: Record<string, unknown> = {};
                queueMicrotask(() => {
                  if (failMode === 'tx') {
                    getReq.error = new Error('get failed');
                    (getReq.onerror as (() => void) | undefined)?.();
                  } else {
                    getReq.result = store.get(key);
                    (getReq.onsuccess as (() => void) | undefined)?.();
                  }
                });
                return getReq;
              },
              delete: (key: string) => {
                queueMicrotask(() => {
                  if (failMode === 'tx') {
                    tx.error = new Error('delete failed');
                    (tx.onerror as (() => void) | undefined)?.();
                  } else {
                    store.delete(key);
                    (tx.oncomplete as (() => void) | undefined)?.();
                  }
                });
              },
            };
            return Object.assign(tx, { objectStore: () => objStore });
          },
        };
        req.result = db;
        (req.onupgradeneeded as (() => void) | undefined)?.();
        // Cover branch where store already exists
        db.objectStoreNames.contains = () => true;
        (req.onupgradeneeded as (() => void) | undefined)?.();
        (req.onsuccess as (() => void) | undefined)?.();
      });
      return req;
    },
  };
}

describe('crypto & persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker;
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker;
  });

  it('hashes and verifies passwords with PBKDF2-SHA256', async () => {
    const hashed = await hashPassword('SuperSecret!99', undefined, 1000);
    const rec: AuthRecord = {
      ...DEFAULT_OWNER_AUTH,
      salt: hashed.salt,
      hash: hashed.hash,
      iterations: 1000,
    };
    expect(await verifyPassword('SuperSecret!99', rec)).toBe(true);
    expect(await verifyPassword('WrongPass', rec)).toBe(false);
    // Different hash byte length branch in timingSafeEqual
    expect(await verifyPassword('SuperSecret!99', { ...rec, hash: 'AAAA' })).toBe(false);
  });

  it('encrypts and decrypts SupervisorState with AES-256-GCM', async () => {
    const state = createThomasDefaultState();
    const env = await encryptVault(state, 'VaultPass#2026', state.profile.email);
    expect(env.format).toBe('DSV-VAULT-V1');
    const restored = await decryptVault(env, 'VaultPass#2026');
    expect(restored.profile.email).toBe(state.profile.email);

    await expect(decryptVault({ ...env, format: 'BAD' as 'DSV-VAULT-V1' }, 'VaultPass#2026')).rejects.toThrow(
      /Unsupported vault format/i
    );
  }, 15000);

  it('validates and generates PayPal license keys', () => {
    const proKey = generatePayPalLicenseKey('pro');
    const entKey = generatePayPalLicenseKey('enterprise');
    const defaultKey = generatePayPalLicenseKey();
    expect(validateLicenseKey(proKey)).toEqual({ valid: true, tier: 'pro' });
    expect(validateLicenseKey(entKey)).toEqual({ valid: true, tier: 'enterprise' });
    expect(validateLicenseKey(defaultKey)).toEqual({ valid: true, tier: 'pro' });
    expect(validateLicenseKey('INVALID-KEY')).toEqual({ valid: false, tier: 'pro' });
  });

  it('loads and saves auth accounts safely', () => {
    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);

    const user: AuthRecord = {
      ...DEFAULT_OWNER_AUTH,
      email: 'alice@example.com',
      displayName: 'Alice',
      tier: 'pro',
    };
    const afterAdd = saveAuthAccount(user);
    expect(afterAdd).toHaveLength(2);

    // Update existing account branch
    const afterUpdate = saveAuthAccount({ ...user, displayName: 'Alice Updated' });
    expect(afterUpdate.find((a) => a.email === 'alice@example.com')?.displayName).toBe('Alice Updated');

    // Stored list without owner still restores owner
    localStorage.setItem('ds_auth_accounts_v1', JSON.stringify([user]));
    expect(loadAuthAccounts()[0].email).toBe(DEFAULT_OWNER_AUTH.email);

    // Corrupt JSON fallback
    localStorage.setItem('ds_auth_accounts_v1', '{broken');
    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);
  });

  it('saves, loads, and clears encrypted vaults in IndexedDB', async () => {
    vi.stubGlobal('indexedDB', createMockIndexedDb('none'));
    const env = {
      format: 'DSV-VAULT-V1' as const,
      salt: 's',
      iv: 'i',
      iterations: 1000,
      ciphertext: 'c',
      savedAt: '2026-12-01T00:00:00.000Z',
      ownerEmail: 'a@b.com',
    };
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toBeNull();
    await saveEncryptedVaultToIndexedDB('a@b.com', env);
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toEqual(env);
    await clearEncryptedVaultFromIndexedDB('a@b.com');
    expect(await loadEncryptedVaultFromIndexedDB('a@b.com')).toBeNull();

    vi.stubGlobal('indexedDB', createMockIndexedDb('tx'));
    await expect(saveEncryptedVaultToIndexedDB('a@b.com', env)).rejects.toThrow(/put failed/i);
    await expect(loadEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/get failed/i);
    await expect(clearEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/delete failed/i);

    vi.stubGlobal('indexedDB', createMockIndexedDb('open'));
    await expect(loadEncryptedVaultFromIndexedDB('a@b.com')).rejects.toThrow(/open failed/i);
  });

  it('saves and loads vault from disk via File System Access API and fallback', async () => {
    const env = {
      format: 'DSV-VAULT-V1' as const,
      salt: 's',
      iv: 'i',
      iterations: 1000,
      ciphertext: 'c',
      savedAt: '2026-12-01T00:00:00.000Z',
      ownerEmail: 'a@b.com',
    };

    // Fallback download path
    const dlRes = await saveVaultToDisk(env);
    expect(dlRes).toEqual({ method: 'download', fileName: 'digital-supervisor-vault.dsv' });

    // File System Access API save path
    const write = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    (window as unknown as Record<string, unknown>).showSaveFilePicker = vi.fn().mockResolvedValue({
      name: 'vault.dsv',
      createWritable: async () => ({ write, close }),
    });
    const fsRes = await saveVaultToDisk(env, 'vault.dsv');
    expect(fsRes).toEqual({ method: 'fs-access', fileName: 'vault.dsv' });
    expect(write).toHaveBeenCalled();

    // File System Access API open path
    (window as unknown as Record<string, unknown>).showOpenFilePicker = vi.fn().mockResolvedValue([
      { getFile: async () => ({ text: async () => JSON.stringify(env) }) },
    ]);
    expect(await loadVaultFromDisk()).toEqual(env);

    // Fallback file input open path (success, invalid JSON, no file)
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker;
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag) as HTMLInputElement;
      if (tag === 'input') {
        el.click = () => {
          Object.defineProperty(el, 'files', {
            value: [{ text: async () => JSON.stringify(env) }],
          });
          el.onchange?.(new Event('change'));
        };
      }
      return el;
    });
    expect(await loadVaultFromDisk()).toEqual(env);

    // Invalid file in fallback
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag) as HTMLInputElement;
      if (tag === 'input') {
        el.click = () => {
          Object.defineProperty(el, 'files', {
            value: [{ text: async () => '' }],
          });
          el.onchange?.(new Event('change'));
        };
      }
      return el;
    });
    await expect(loadVaultFromDisk()).rejects.toThrow(/Vault file is empty/i);

    // No file selected in fallback
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag) as HTMLInputElement;
      if (tag === 'input') {
        el.click = () => {
          Object.defineProperty(el, 'files', { value: [] });
          el.onchange?.(new Event('change'));
        };
      }
      return el;
    });
    await expect(loadVaultFromDisk()).rejects.toThrow(/No file selected/i);
  });
});
