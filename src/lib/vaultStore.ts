import type { EncryptedVaultEnvelope, SealedVaultEnvelope, SupervisorState, VaultEnvelope } from '../types';
import { saveEncryptedVaultToIndexedDB } from './crypto';
import { packVault, VAULT_FORMAT } from './vaultFormat';
import { isNativeApp, readNativeVault, writeNativeVault } from './nativeVault';
import { isProtected } from './accounts/session';
import { readSignedInVault, writeSignedInVault } from './accounts/userVault';

export const DEFAULT_VAULT_PATH = 'store/vault.dsv';

export interface StoreVaultReadResult {
  exists: boolean;
  empty: boolean;
  createdDefault?: boolean;
  path: string;
  envelope: VaultEnvelope | null;
}

export function parseVaultEnvelope(rawText: string): VaultEnvelope {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Vault file is empty (0 bytes). Start with clean defaults and click Save Screen to initialize store/vault.dsv.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error('Vault file is not valid JSON. Choose a valid .dsv file or start with clean defaults.');
  }
  const plain = parsed as { format?: unknown; state?: unknown; savedAt?: unknown } | null;
  if (plain?.format === VAULT_FORMAT) {
    if (!plain.state || typeof plain.state !== 'object' || typeof plain.savedAt !== 'string') {
      throw new Error('Vault file has an incomplete URIEL-VAULT-V2 schema.');
    }
    return parsed as VaultEnvelope;
  }
  if ((plain?.format as string) === 'URIEL-VAULT-V3') {
    const sealed = parsed as Partial<SealedVaultEnvelope>;
    if (!sealed.unlock || typeof sealed.iv !== 'string' || typeof sealed.ciphertext !== 'string') throw new Error('Vault file has an incomplete URIEL-VAULT-V3 schema.');
    return parsed as VaultEnvelope;
  }
  const env = parsed as Partial<EncryptedVaultEnvelope>;
  if (
    !env ||
    env.format !== 'DSV-VAULT-V1' ||
    typeof env.salt !== 'string' ||
    typeof env.iv !== 'string' ||
    typeof env.ciphertext !== 'string' ||
    typeof env.iterations !== 'number'
  ) {
    throw new Error('Vault file is not a Uriel vault (URIEL-VAULT-V2, or legacy DSV-VAULT-V1).');
  }
  return env as EncryptedVaultEnvelope;
}

export async function readDefaultStoreVault(): Promise<StoreVaultReadResult | null> {
  try {
    if (isProtected()) return await readSignedInVault();
    if (isNativeApp()) return await readNativeVault(parseVaultEnvelope);
    const res = await fetch('/api/vault', { method: 'GET' });
    if (!res.ok) return null;
    const data = (await res.json()) as StoreVaultReadResult;
    return data;
  } catch {
    return null;
  }
}

export async function writeDefaultStoreVault(
  envelope: VaultEnvelope
): Promise<boolean> {
  try {
    if (isProtected()) return await writeSignedInVault(envelope);
    if (isNativeApp()) return await writeNativeVault(envelope);
    const res = await fetch('/api/vault', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(envelope),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function ensureDefaultPersistentVault(
  initialState: SupervisorState,
  ownerEmail: string,
): Promise<{ created: boolean; savedAt: string }> {
  const existing = await readDefaultStoreVault();
  if (existing && !existing.empty && existing.envelope) {
    return { created: false, savedAt: existing.envelope.savedAt };
  }
  const envelope = packVault(initialState, ownerEmail);
  await writeDefaultStoreVault(envelope);
  await saveEncryptedVaultToIndexedDB(ownerEmail, envelope).catch(() => undefined);
  return { created: true, savedAt: envelope.savedAt };
}
