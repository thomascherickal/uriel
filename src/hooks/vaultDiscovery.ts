import type { VaultEnvelope } from '../types';
import { loadEncryptedVaultFromIndexedDB, loadLegacyProfileEmails } from '../lib/crypto';
import { readDefaultStoreVault } from '../lib/vaultStore';

export interface VaultDiscovery {
  storeEnvelope: VaultEnvelope | null;
  idbEnvelope: VaultEnvelope | null;
  /** The key the browser vault was found under: this profile's email or an older profile's. */
  idbEmail: string | null;
}

/** Looks for saved vaults: store/vault.dsv first, then the browser vault of this or an older profile. */
export async function discoverVaults(email: string): Promise<VaultDiscovery> {
  const storeRes = await readDefaultStoreVault().catch(() => null);
  const storeEnvelope = storeRes && !storeRes.empty ? storeRes.envelope : null;
  const candidates = [email, ...loadLegacyProfileEmails().filter((e) => e.toLowerCase() !== email.toLowerCase())];
  const found = await Promise.all(candidates.map((c) => loadEncryptedVaultFromIndexedDB(c).catch(() => null)));
  const index = found.findIndex(Boolean);
  if (index >= 0) return { storeEnvelope, idbEnvelope: found[index], idbEmail: candidates[index] };
  return { storeEnvelope, idbEnvelope: null, idbEmail: null };
}
