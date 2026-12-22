import type { VaultEnvelope } from '../../types';
import { isProtected } from '../accounts/session';

const DB_NAME = 'digital-supervisor-vault-db';
const STORE_NAME = 'vaults';

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveEncryptedVaultToIndexedDB(
  email: string,
  envelope: VaultEnvelope
): Promise<void> {
  // Signed-in users are saved encrypted, in their own folder, by the vault store.
  if (isProtected()) return;
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(envelope, email.toLowerCase());
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadEncryptedVaultFromIndexedDB(
  email: string
): Promise<VaultEnvelope | null> {
  if (isProtected()) return null;
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(email.toLowerCase());
    req.onsuccess = () => resolve((req.result as VaultEnvelope | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function clearEncryptedVaultFromIndexedDB(email: string): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(email.toLowerCase());
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
