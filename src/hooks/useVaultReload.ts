import { useState } from 'react';
import type { AuthRecord, ScreenKey, SupervisorState } from '../types';
import { createThomasDefaultState } from '../data/presets';
import { DEFAULT_OWNER_AUTH, decryptVault, loadEncryptedVaultFromIndexedDB, loadVaultFromDisk } from '../lib/crypto';
import { ensureDefaultPersistentVault, readDefaultStoreVault } from '../lib/vaultStore';

const IS_VITE_DEV = import.meta.env.MODE === 'development';

export function useVaultReload(
  setState: (s: SupervisorState) => void,
  setScreen: (s: ScreenKey) => void,
  setLastSavedAt: (v: string | null) => void,
  flashStatus: (msg: string) => void
) {
  const [account, setAccount] = useState<AuthRecord | null>(() => (IS_VITE_DEV ? DEFAULT_OWNER_AUTH : null));
  const [sessionPassword, setSessionPassword] = useState<string | null>(() => (IS_VITE_DEV ? 'dev-creator-session' : null));
  const [showReloadModal, setShowReloadModal] = useState(false);
  const [hasStoreVault, setHasStoreVault] = useState(false);
  const [hasIdbVault, setHasIdbVault] = useState(false);
  const [storedSavedAt, setStoredSavedAt] = useState<string | null>(null);
  const [reloadBusy, setReloadBusy] = useState(false);
  const [reloadError, setReloadError] = useState<string | null>(null);

  const handleAuthenticated = async (auth: AuthRecord, rawPwd: string, isNewUser: boolean) => {
    setAccount(auth);
    setSessionPassword(rawPwd);
    if (isNewUser) {
      const fresh = createThomasDefaultState();
      fresh.profile = { ...fresh.profile, name: auth.displayName, email: auth.email, setupCompleted: false };
      setState(fresh);
      setScreen('wizard');
      setShowReloadModal(false);
      const init = await ensureDefaultPersistentVault(fresh, rawPwd, auth.email).catch(() => null);
      if (init?.created) { setLastSavedAt(init.savedAt); flashStatus('Created default persistent store/vault.dsv'); }
      return;
    }
    const storeRes = await readDefaultStoreVault().catch(() => null);
    const idbEnv = await loadEncryptedVaultFromIndexedDB(auth.email).catch(() => null);
    const hasFile = Boolean(storeRes && !storeRes.empty && storeRes.envelope);
    if (!hasFile && !idbEnv) {
      setHasStoreVault(false); setHasIdbVault(false); setStoredSavedAt(null); setReloadError(null); setShowReloadModal(true);
      return;
    }
    setHasStoreVault(hasFile);
    setHasIdbVault(Boolean(idbEnv));
    setStoredSavedAt(storeRes?.envelope?.savedAt ?? idbEnv?.savedAt ?? null);
    setReloadError(null);
    setShowReloadModal(true);
  };

  const approveReload = async (source: 'store' | 'idb' | 'disk') => {
    if (!account || !sessionPassword) return;
    setReloadBusy(true);
    setReloadError(null);
    try {
      const env =
        source === 'store'
          ? (await readDefaultStoreVault())?.envelope
          : source === 'idb'
          ? await loadEncryptedVaultFromIndexedDB(account.email)
          : await loadVaultFromDisk();
      if (!env) { setShowReloadModal(false); return; }
      setState(await decryptVault(env, sessionPassword));
      setLastSavedAt(env.savedAt);
      setShowReloadModal(false);
      flashStatus(`Decrypted vault restored (${source})`);
    } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Decryption failed.');
    } finally {
      setReloadBusy(false);
    }
  };

  const approveCreateVault = async () => {
    if (!account || !sessionPassword) return;
    setReloadBusy(true); setReloadError(null);
    try {
      const fresh = createThomasDefaultState();
      const init = await ensureDefaultPersistentVault(fresh, sessionPassword, account.email);
      setState(fresh); setLastSavedAt(init.savedAt); setShowReloadModal(false);
      flashStatus('Created encrypted store/vault.dsv with permission');
    } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Failed to create file vault.');
    } finally { setReloadBusy(false); }
  };

  const lockVault = () => { setAccount(null); setSessionPassword(null); setShowReloadModal(false); };

  return {
    account, sessionPassword, showReloadModal, hasStoreVault, hasIdbVault,
    storedSavedAt, reloadBusy, reloadError, setShowReloadModal,
    handleAuthenticated, approveReload, approveCreateVault, lockVault,
  };
}
