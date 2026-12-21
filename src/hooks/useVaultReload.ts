import { useEffect, useRef, useState } from 'react';
import type { AuthRecord, ScreenKey, SupervisorState } from '../types';
import { createBlankSupervisorState } from '../data/presets';
import { DEFAULT_OWNER_AUTH, decryptVault, loadEncryptedVaultFromIndexedDB, loadVaultFromDisk } from '../lib/crypto';
import { ensureDefaultPersistentVault, readDefaultStoreVault } from '../lib/vaultStore';
import { autoPopulateSupervisorState } from '../services/autoPopulate';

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
  const devBootedRef = useRef(false);

  useEffect(() => {
    if (!IS_VITE_DEV || devBootedRef.current) return;
    devBootedRef.current = true;
    const devBlank = autoPopulateSupervisorState(createBlankSupervisorState(), { account: DEFAULT_OWNER_AUTH });
    void ensureDefaultPersistentVault(devBlank, 'dev-creator-session', DEFAULT_OWNER_AUTH.email)
      .then((init) => { if (init.created) { setLastSavedAt(init.savedAt); flashStatus('Initialized minimal store/vault.dsv for 6-Phase Setup'); } })
      .catch(() => undefined);
  }, [setLastSavedAt, flashStatus]);

  const handleAuthenticated = async (auth: AuthRecord, rawPwd: string, isNewUser: boolean) => {
    setAccount(auth); setSessionPassword(rawPwd);
    if (isNewUser) {
      const fresh = autoPopulateSupervisorState(createBlankSupervisorState(), { account: auth });
      fresh.profile = { ...fresh.profile, setupCompleted: false };
      setState(fresh); setScreen('wizard'); setShowReloadModal(false);
      const init = await ensureDefaultPersistentVault(fresh, rawPwd, auth.email).catch(() => null);
      if (init?.created) { setLastSavedAt(init.savedAt); flashStatus('Created minimal store/vault.dsv for 6-Phase Setup'); }
      return;
    }
    const storeRes = await readDefaultStoreVault().catch(() => null);
    const idbEnv = await loadEncryptedVaultFromIndexedDB(auth.email).catch(() => null);
    const hasFile = Boolean(storeRes && !storeRes.empty && storeRes.envelope);
    if (!hasFile && !idbEnv) {
      setHasStoreVault(false); setHasIdbVault(false); setStoredSavedAt(null); setReloadError(null); setShowReloadModal(true);
      return;
    }
    setHasStoreVault(hasFile); setHasIdbVault(Boolean(idbEnv));
    setStoredSavedAt(storeRes?.envelope?.savedAt ?? idbEnv?.savedAt ?? null);
    setReloadError(null); setShowReloadModal(true);
  };

  const approveReload = async (source: 'store' | 'idb' | 'disk') => {
    if (!account || !sessionPassword) return;
    setReloadBusy(true); setReloadError(null);
    try {
      const env = source === 'store' ? (await readDefaultStoreVault())?.envelope
        : source === 'idb' ? await loadEncryptedVaultFromIndexedDB(account.email)
        : await loadVaultFromDisk();
      const restored = env ? await decryptVault(env, sessionPassword) : null;
      if (env && restored) {
        setState(autoPopulateSupervisorState(restored, { account }));
        setLastSavedAt(env.savedAt); flashStatus(`Decrypted vault restored (${source})`);
      }
      setShowReloadModal(false);
    } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Decryption failed.');
    } finally { setReloadBusy(false); }
  };

  const approveCreateVault = async () => {
    if (!account || !sessionPassword) return;
    setReloadBusy(true); setReloadError(null);
    try {
      const fresh = autoPopulateSupervisorState(createBlankSupervisorState(), { account });
      fresh.profile = { ...fresh.profile, setupCompleted: false };
      const init = await ensureDefaultPersistentVault(fresh, sessionPassword, account.email);
      setState(fresh); setScreen('wizard'); setLastSavedAt(init.savedAt); setShowReloadModal(false);
      flashStatus('Created minimal store/vault.dsv for 6-Phase Setup');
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
