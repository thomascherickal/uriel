import { invoke, isTauri } from '@tauri-apps/api/core';
import type { PlainVaultEnvelope, VaultEnvelope } from '../../types';
import { clearEncryptedVaultFromIndexedDB, loadEncryptedVaultFromIndexedDB } from '../crypto/indexedDb';
import { DEV_PROFILE, LOCAL_PROFILE, loadLegacyProfileEmails } from '../crypto/profile';
import { readDefaultStoreVault, writeDefaultStoreVault } from '../vaultStore';
import { readSignedInVault } from './userVault';

export interface PlainData { newest: PlainVaultEnvelope | null; browserKeys: string[] }

const isPlain = (env: VaultEnvelope | null | undefined): env is PlainVaultEnvelope => env?.format === 'URIEL-VAULT-V2';

/** Collects unencrypted vaults left by earlier versions. Call before sign-in is required. */
export async function findPlainData(): Promise<PlainData> {
  const emails = [LOCAL_PROFILE.email, DEV_PROFILE.email, ...loadLegacyProfileEmails()];
  const inBrowser = await Promise.all(emails.map(async (email) => ({ email, env: await loadEncryptedVaultFromIndexedDB(email).catch(() => null) })));
  const onDisk = (await readDefaultStoreVault())?.envelope;
  const plain = [onDisk, ...inBrowser.map((b) => b.env)].filter(isPlain);
  plain.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  return { newest: plain[0] ?? null, browserKeys: inBrowser.filter((b) => isPlain(b.env)).map((b) => b.email) };
}

async function deletePlain(browserKeys: string[]) {
  if (isTauri()) await invoke('delete_plain_vault');
  else await fetch('/api/vault', { method: 'DELETE' }).catch(() => undefined);
  await Promise.all(browserKeys.map((email) => clearEncryptedVaultFromIndexedDB(email)));
}

/**
 * Encrypts the newest old vault into the signed-in (first) user's folder, reads it back,
 * and only then deletes every unencrypted copy.
 */
export async function migratePlainData(found: PlainData): Promise<void> {
  if (!found.newest) return;
  const written = await writeDefaultStoreVault(found.newest);
  if (!written || (await readSignedInVault()).empty) throw new Error('Your old data could not be encrypted, so it was left as it was.');
  await deletePlain(found.browserKeys);
}
