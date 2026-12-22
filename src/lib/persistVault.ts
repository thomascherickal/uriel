import type { SupervisorState } from '../types';
import { saveEncryptedVaultToIndexedDB } from './crypto';
import { writeDefaultStoreVault } from './vaultStore';
import { packVault } from './vaultFormat';

/** Writes the vault to the browser, then to store/vault.dsv where the dev or preview server offers it. */
export async function persistVault(state: SupervisorState, email: string) {
  const env = packVault(state, email);
  await saveEncryptedVaultToIndexedDB(email, env);
  return { env, savedStore: await writeDefaultStoreVault(env) };
}
