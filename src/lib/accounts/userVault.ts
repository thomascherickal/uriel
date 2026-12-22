import type { SealedVaultEnvelope, VaultEnvelope } from '../../types';
import type { StoreVaultReadResult } from '../vaultStore';
import { seal, unseal } from './sealed';
import { activeSession, trackWrite } from './session';
import { readUserFile, writeUserFile } from './userFiles';

/** The signed-in user's vault, decrypted in memory for the rest of the app. */
export async function readSignedInVault(): Promise<StoreVaultReadResult> {
  const { id, email } = activeSession();
  const path = `users/${id}/vault.dsv`;
  const text = await readUserFile(id, 'vault.dsv');
  if (!text) return { exists: false, empty: true, path, envelope: null };
  const sealed = JSON.parse(text) as SealedVaultEnvelope;
  const state = await unseal(sealed);
  return { exists: true, empty: false, path, envelope: { format: 'URIEL-VAULT-V2', savedAt: sealed.savedAt, ownerEmail: email, state } };
}

export function writeSignedInVault(envelope: VaultEnvelope): Promise<boolean> {
  const { id } = activeSession();
  return trackWrite((async () => {
    if (envelope.format !== 'URIEL-VAULT-V2') throw new Error('Only open vaults can be saved.');
    await writeUserFile(id, 'vault.dsv', JSON.stringify(await seal(envelope)));
    return true;
  })());
}
