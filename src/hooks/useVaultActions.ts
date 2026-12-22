import type { Dispatch, SetStateAction } from 'react';
import type { AuthRecord, ScreenKey, SupervisorState } from '../types';
import { createBlankSupervisorState } from '../data/presets';
import { loadEncryptedVaultFromIndexedDB, loadVaultFromDisk, saveVaultToDisk } from '../lib/crypto';
import { persistVault } from '../lib/persistVault';
import { rolloverState } from '../services/rollover';
import { readDefaultStoreVault } from '../lib/vaultStore';
import { keepLocalSecrets, openVault, packVault, withoutSecrets } from '../lib/vaultFormat';
import { applySliceFromSnapshot, resetSliceToDefaults } from '../services/supervisorState';
import { mergeVaultStates } from '../services/vaultMerge';
import { pullVaultFromGist, pushVaultToGist } from '../services/gistSync';

export function createVaultActionHandlers(params: {
  account: AuthRecord;
  /** Password of a legacy encrypted vault, when one was opened this session. */
  legacyPassword: string | null;
  state: SupervisorState;
  setState: Dispatch<SetStateAction<SupervisorState>>;
  setLastSavedAt: (v: string | null) => void;
  flashStatus: (msg: string) => void;
}) {
  const { account, legacyPassword, state, setState, setLastSavedAt, flashStatus } = params;
  const persist = (next: SupervisorState) => persistVault(next, account.email);

  const saveSlice = async (screenKey: ScreenKey) => {
    try {
      const now = new Date().toISOString(); const next: SupervisorState = { ...state, updatedAt: now };
      const { savedStore } = await persist(next);
      setState(next); setLastSavedAt(now);
      flashStatus(savedStore ? `Saved to store/vault.dsv (${screenKey})` : `Saved to browser vault (${screenKey})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Save failed'); }
  };

  const loadSlice = async (screenKey: ScreenKey) => {
    try {
      const storeRes = await readDefaultStoreVault();
      const env = (storeRes && !storeRes.empty ? storeRes.envelope : null) ?? (await loadEncryptedVaultFromIndexedDB(account.email));
      if (!env) { flashStatus('No saved snapshot yet'); return; }
      const saved = rolloverState(await openVault(env, legacyPassword));
      setState((cur) => applySliceFromSnapshot(cur, saved, screenKey)); flashStatus(`Reloaded saved slice (${screenKey})`);
    } catch { flashStatus('Could not open saved slice'); }
  };

  const resetSlice = async (screenKey: ScreenKey) => {
    const now = new Date().toISOString();
    const next: SupervisorState = { ...resetSliceToDefaults(state, createBlankSupervisorState(), screenKey), updatedAt: now };
    setState(next);
    try { await persist(next); setLastSavedAt(now); } catch { /* keep in-memory reset */ }
    flashStatus(`Reset ${screenKey} to defaults`);
  };

  const exportDisk = async () => {
    try {
      const { env } = await persist(state);
      const res = await saveVaultToDisk(env, 'vault.dsv'); setLastSavedAt(env.savedAt);
      flashStatus(`Written to disk (${res.fileName})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Export cancelled'); }
  };

  const importDisk = async (mergeMode = false) => {
    try {
      const env = await loadVaultFromDisk(); const opened = await openVault(env, legacyPassword);
      // A sync file carries no keys, so this device keeps its own keys and tokens.
      setState((cur) => (mergeMode ? { ...keepLocalSecrets(mergeVaultStates(cur, opened), cur), gistSync: cur.gistSync } : opened)); setLastSavedAt(env.savedAt);
      flashStatus(mergeMode ? 'Merged .dsv disk vault' : '.dsv disk vault loaded');
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Disk import failed'); }
  };

  const pushGist = async () => {
    try {
      const cfg = state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null };
      const res = await pushVaultToGist(packVault(withoutSecrets(state), account.email), cfg.githubToken, cfg.gistId);
      setState((s) => ({ ...s, gistSync: { ...cfg, gistId: res.gistId, lastSyncedAt: res.updatedAt } }));
      flashStatus(`Pushed vault to private Gist without keys or tokens (${res.gistId.slice(0, 8)})`);
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Gist push failed'); }
  };
  const pullAndMergeGist = async () => {
    try {
      const cfg = state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null };
      const env = await pullVaultFromGist(cfg.githubToken, cfg.gistId); const remote = await openVault(env, legacyPassword);
      setState((cur) => ({ ...keepLocalSecrets(mergeVaultStates(cur, remote), cur), gistSync: { ...cfg, lastSyncedAt: new Date().toISOString() } }));
      flashStatus('Pulled & merged vault from private Gist');
    } catch (err) { flashStatus(err instanceof Error ? err.message : 'Gist pull failed'); }
  };

  return { saveSlice, loadSlice, resetSlice, exportDisk, importDisk, pushGist, pullAndMergeGist };
}
