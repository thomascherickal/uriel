import type { EncryptedVaultEnvelope, PlainVaultEnvelope, SupervisorState, VaultEnvelope } from '../types';
import { decryptVault } from './crypto/vaultCrypto';
import { unseal } from './accounts/sealed';

/** Current vault format (ADR-0006): plain JSON on this device, never committed to Git. */
export const VAULT_FORMAT = 'URIEL-VAULT-V2';
export const LEGACY_PASSWORD_NEEDED =
  'This vault was saved with a password by an older version of Uriel. Enter that password once to open it.';
export const LEGACY_PASSWORD_WRONG = 'That password did not open this older vault. Check it and try again.';

export function packVault(state: SupervisorState, ownerEmail: string, now = new Date()): PlainVaultEnvelope {
  return { format: VAULT_FORMAT, savedAt: now.toISOString(), ownerEmail, state };
}

export function isLegacyVault(env: VaultEnvelope): env is EncryptedVaultEnvelope {
  return env.format === 'DSV-VAULT-V1';
}

/** Opens a plain vault directly, or a legacy encrypted one with the password it was saved with. */
export async function openVault(env: VaultEnvelope, legacyPassword?: string | null): Promise<SupervisorState> {
  if (env.format === 'URIEL-VAULT-V3') return unseal(env);
  if (!isLegacyVault(env)) return env.state;
  if (!legacyPassword) throw new Error(LEGACY_PASSWORD_NEEDED);
  try {
    return await decryptVault(env, legacyPassword);
  } catch {
    throw new Error(LEGACY_PASSWORD_WRONG);
  }
}

/** Copy of the state with every API key and token emptied, for anything that leaves this device. */
export function withoutSecrets(state: SupervisorState): SupervisorState {
  return {
    ...state,
    aiProviders: state.aiProviders.map((p) => ({ ...p, apiKey: '' })),
    mcpConnectors: state.mcpConnectors.map((c) => ({ ...c, apiKey: '' })),
    gistSync: state.gistSync ? { ...state.gistSync, githubToken: '' } : undefined,
  };
}

/** After a merge with a secret-free copy, puts back the keys this device already holds. */
export function keepLocalSecrets(merged: SupervisorState, local: SupervisorState): SupervisorState {
  const aiKeys = new Map(local.aiProviders.map((p) => [p.id, p.apiKey]));
  const mcpKeys = new Map(local.mcpConnectors.map((c) => [c.id, c.apiKey]));
  return {
    ...merged,
    aiProviders: merged.aiProviders.map((p) => ({ ...p, apiKey: p.apiKey || aiKeys.get(p.id) || '' })),
    mcpConnectors: merged.mcpConnectors.map((c) => ({ ...c, apiKey: c.apiKey || mcpKeys.get(c.id) || '' })),
  };
}
