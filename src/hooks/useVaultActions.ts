import type { Dispatch, SetStateAction } from 'react';
import type { AuthRecord, ScreenKey, SupervisorState } from '../types';
import { createBlankSupervisorState } from '../data/presets';
import { decryptVault, encryptVault, loadEncryptedVaultFromIndexedDB, loadVaultFromDisk, saveEncryptedVaultToIndexedDB, saveVaultToDisk } from '../lib/crypto';
import { readDefaultStoreVault, writeDefaultStoreVault } from '../lib/vaultStore';
import { applySliceFromSnapshot, resetSliceToDefaults } from '../services/supervisorState';
import { mergeVaultStates } from '../services/vaultMerge';
import { pullVaultFromGist, pushVaultToGist } from '../services/gistSync';
import { getEntitlements } from '../services/entitlements';

export function createVaultActionHandlers(params: {
  account: AuthRecord | null;
  sessionPassword: string | null;
  state: SupervisorState;
  setState: Dispatch<SetStateAction<SupervisorState>>;
  setLastSavedAt: (v: string | null) => void;
  flashStatus: (msg: string) => void;
}) {
  const { account, sessionPassword, state, setState, setLastSavedAt, flashStatus } = params;

  const saveSlice = async (screenKey: ScreenKey) => {
    if (!account || !sessionPassword) return;
    try {
      const now = new Date().toISOString(); const next: SupervisorState = { ...state, updatedAt: now };
      const env = await encryptVault(next, sessionPassword, account.email);
      await saveEncryptedVaultToIndexedDB(account.email, env); const savedStore = await writeDefaultStoreVault(env);
      setState(next); setLastSavedAt(now);
      flashStatus(savedStore ? `Saved to store/vault.dsv (${screenKey})` : `Saved to browser vault (${screenKey})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Save failed'); }
  };

  const loadSlice = async (screenKey: ScreenKey) => {
    if (!account || !sessionPassword) return;
    try {
      const storeRes = await readDefaultStoreVault();
      const env = (storeRes && !storeRes.empty ? storeRes.envelope : null) ?? (await loadEncryptedVaultFromIndexedDB(account.email));
      if (!env) { flashStatus('No saved encrypted snapshot yet'); return; }
      const saved = await decryptVault(env, sessionPassword);
      setState((cur) => applySliceFromSnapshot(cur, saved, screenKey)); flashStatus(`Reloaded encrypted slice (${screenKey})`);
    } catch { flashStatus('Could not decrypt saved slice'); }
  };

  const resetSlice = async (screenKey: ScreenKey) => {
    const now = new Date().toISOString();
    const next: SupervisorState = { ...resetSliceToDefaults(state, createBlankSupervisorState(), screenKey), updatedAt: now };
    setState(next);
    if (account && sessionPassword) {
      try {
        const env = await encryptVault(next, sessionPassword, account.email);
        await saveEncryptedVaultToIndexedDB(account.email, env); await writeDefaultStoreVault(env); setLastSavedAt(now);
      } catch { /* keep in-memory reset */ }
    }
    flashStatus(`Reset ${screenKey} to defaults`);
  };

  const exportDisk = async () => {
    if (!account || !sessionPassword) return;
    try {
      const env = await encryptVault(state, sessionPassword, account.email);
      await saveEncryptedVaultToIndexedDB(account.email, env); await writeDefaultStoreVault(env);
      const res = await saveVaultToDisk(env, 'vault.dsv'); setLastSavedAt(env.savedAt);
      flashStatus(`Written to disk (${res.fileName})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Export cancelled'); }
  };

  const importDisk = async (mergeMode = false) => {
    if (!sessionPassword) return;
    try {
      const env = await loadVaultFromDisk(); const dec = await decryptVault(env, sessionPassword);
      setState((cur) => (mergeMode ? mergeVaultStates(cur, dec) : dec)); setLastSavedAt(env.savedAt);
      flashStatus(mergeMode ? 'Monotonically merged .dsv disk vault' : 'Decrypted .dsv disk vault loaded');
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Disk import failed'); }
  };

  const cloudAllowed = () => (!account || getEntitlements(account).cloudSyncAllowed ? true : (flashStatus('Cloud Sync Trial expired. Upgrade via PayPal ($5/mo, $50/yr, $250 lifetime). Local Core stays free.'), false));

  const pushGist = async () => {
    if (!account || !sessionPassword || !cloudAllowed()) return;
    try {
      const cfg = state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null };
      const env = await encryptVault(state, sessionPassword, account.email);
      const res = await pushVaultToGist(env, cfg.githubToken, cfg.gistId);
      setState((s) => ({ ...s, gistSync: { ...cfg, gistId: res.gistId, lastSyncedAt: res.updatedAt } }));
      flashStatus(`Pushed encrypted vault to private Gist (${res.gistId.slice(0, 8)})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Gist push failed'); }
  };
  const pullAndMergeGist = async () => {
    if (!sessionPassword || !cloudAllowed()) return;
    try {
      const cfg = state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null };
      const env = await pullVaultFromGist(cfg.githubToken, cfg.gistId); const remote = await decryptVault(env, sessionPassword);
      setState((cur) => ({ ...mergeVaultStates(cur, remote), gistSync: { ...cfg, lastSyncedAt: new Date().toISOString() } }));
      flashStatus('Pulled & merged encrypted vault from private Gist');
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Gist pull failed'); }
  };

  return { saveSlice, loadSlice, resetSlice, exportDisk, importDisk, pushGist, pullAndMergeGist };
}
