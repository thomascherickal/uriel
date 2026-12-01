import type { EncryptedVaultEnvelope, SupervisorState } from '../types';
import { encryptVault, saveEncryptedVaultToIndexedDB } from './crypto';

export const DEFAULT_VAULT_PATH = 'store/vault.dsv';

export interface StoreVaultReadResult {
  exists: boolean;
  empty: boolean;
  createdDefault?: boolean;
  path: string;
  envelope: EncryptedVaultEnvelope | null;
}

export function parseVaultEnvelope(rawText: string): EncryptedVaultEnvelope {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error(
      'Vault file is empty (0 bytes). Start with clean defaults and click Save Screen to initialize store/vault.dsv.'
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error(
      'Vault file is not valid JSON. Choose a valid .dsv file or start with clean defaults.'
    );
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
    throw new Error('Vault file has an unsupported or incomplete DSV-VAULT-V1 schema.');
  }
  return env as EncryptedVaultEnvelope;
}

export async function readDefaultStoreVault(): Promise<StoreVaultReadResult | null> {
  try {
    const res = await fetch('/api/vault', { method: 'GET' });
    if (!res.ok) return null;
    const data = (await res.json()) as StoreVaultReadResult;
    return data;
  } catch {
    return null;
  }
}

export async function writeDefaultStoreVault(
  envelope: EncryptedVaultEnvelope
): Promise<boolean> {
  try {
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
  rawPassword: string,
  ownerEmail: string,
): Promise<{ created: boolean; savedAt: string }> {
  const existing = await readDefaultStoreVault();
  if (existing && !existing.empty && existing.envelope) {
    return { created: false, savedAt: existing.envelope.savedAt };
  }
  const envelope = await encryptVault(initialState, rawPassword, ownerEmail);
  await writeDefaultStoreVault(envelope);
  await saveEncryptedVaultToIndexedDB(ownerEmail, envelope).catch(() => undefined);
  return { created: true, savedAt: envelope.savedAt };
}
