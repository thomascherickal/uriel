import { useState } from 'react';
import type { ScreenKey, SupervisorState, VaultEnvelope } from '../types';
import { createBlankSupervisorState } from '../data/presets';
import { DEV_PROFILE, DEV_SESSION_PASSWORD, LOCAL_PROFILE, loadVaultFromDisk, saveEncryptedVaultToIndexedDB } from '../lib/crypto';
import { ensureDefaultPersistentVault, writeDefaultStoreVault } from '../lib/vaultStore';
import { isLegacyVault, LEGACY_PASSWORD_NEEDED, LEGACY_PASSWORD_WRONG, openVault, packVault } from '../lib/vaultFormat';
import { autoPopulateSupervisorState } from '../services/autoPopulate';
import { isProtected, lockAndReload, signedInEmail } from '../lib/accounts/session';
import { discoverVaults, type VaultDiscovery } from './vaultDiscovery';

const isViteDev = () => import.meta.env.MODE === 'development';
const EMPTY: VaultDiscovery = { storeEnvelope: null, idbEnvelope: null, idbEmail: null };

export function useVaultReload(
  setState: (s: SupervisorState) => void,
  setScreen: (s: ScreenKey) => void,
  setLastSavedAt: (v: string | null) => void,
  flashStatus: (msg: string) => void
) {
  const [account] = useState(() => {
    const profile = isViteDev() ? DEV_PROFILE : LOCAL_PROFILE;
    return { ...profile, email: signedInEmail() ?? profile.email };
  });
  const [legacyPassword, setLegacyPassword] = useState<string | null>(() => (isViteDev() ? DEV_SESSION_PASSWORD : null));
  const [started, setStarted] = useState(false);
  const [found, setFound] = useState<VaultDiscovery>(EMPTY);
  const [showReloadModal, setShowReloadModal] = useState(false);
  const [looking, setLooking] = useState(false);
  const [reloadBusy, setReloadBusy] = useState(false);
  const [reloadError, setReloadError] = useState<string | null>(null);

  const startFresh = async () => {
    const fresh = autoPopulateSupervisorState(createBlankSupervisorState(), { account });
    fresh.profile = { ...fresh.profile, setupCompleted: false };
    setState(fresh); setScreen('wizard'); setShowReloadModal(false);
    const init = await ensureDefaultPersistentVault(fresh, account.email);
    if (init.created) { setLastSavedAt(init.savedAt); flashStatus('Created store/vault.dsv for 6-Phase Setup'); }
  };

  /** Called when the splash screen ends: asks before reloading anything already saved. */
  const start = async () => {
    setStarted(true); setReloadError(null); setLooking(true);
    const next = await discoverVaults(account.email).finally(() => setLooking(false));
    setFound(next);
    if (next.storeEnvelope || next.idbEnvelope) { setShowReloadModal(true); return; }
    await startFresh().catch(() => undefined);
  };

  const readSource = (source: 'store' | 'idb' | 'disk'): Promise<VaultEnvelope | null> =>
    source === 'disk' ? loadVaultFromDisk() : Promise.resolve(source === 'store' ? found.storeEnvelope : found.idbEnvelope);

  const restore = async (env: VaultEnvelope, source: string, password?: string) => {
    const restored = autoPopulateSupervisorState(await openVault(env, password || legacyPassword), { account });
    setState(restored); setLastSavedAt(env.savedAt);
    if (!isLegacyVault(env)) { flashStatus(`Vault restored (${source})`); return; }
    if (password) setLegacyPassword(password);
    const plain = packVault(restored, account.email);
    await writeDefaultStoreVault(plain); await saveEncryptedVaultToIndexedDB(account.email, plain).catch(() => undefined);
    flashStatus(`Older vault opened and saved without a password (${source})`);
  };

  const approveReload = async (source: 'store' | 'idb' | 'disk', password?: string) => {
    setReloadBusy(true); setReloadError(null);
    try {
      const env = await readSource(source);
      if (env) await restore(env, source, password);
      setShowReloadModal(false);
    } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Could not open that vault.');
    } finally { setReloadBusy(false); }
  };

  const approveCreateVault = async () => {
    setReloadBusy(true); setReloadError(null);
    try { await startFresh(); } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Failed to create file vault.');
    } finally { setReloadBusy(false); }
  };

  const showSplash = () => {
    if (isProtected()) { void lockAndReload(); return; }
    setStarted(false); setShowReloadModal(false);
  };
  const needsLegacyPassword = reloadError === LEGACY_PASSWORD_NEEDED || reloadError === LEGACY_PASSWORD_WRONG;

  return {
    /** True once the question about saved data has been settled. */
    ready: started && !looking && !showReloadModal,
    account, legacyPassword, started, showReloadModal, reloadBusy, reloadError, needsLegacyPassword,
    hasStoreVault: Boolean(found.storeEnvelope), hasIdbVault: Boolean(found.idbEnvelope),
    storedSavedAt: found.storeEnvelope?.savedAt ?? found.idbEnvelope?.savedAt ?? null,
    setShowReloadModal, start, approveReload, approveCreateVault, showSplash,
  };
}
