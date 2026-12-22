import React, { useState } from 'react';
import { isProtected } from '../lib/accounts/session';
import { FolderOpen, HardDrive, KeyRound, RefreshCw, ShieldAlert } from 'lucide-react';

interface VaultReloadModalProps {
  ownerEmail: string;
  hasStoreVaultFile: boolean;
  hasIndexedDbSnapshot: boolean;
  savedAt: string | null;
  busy: boolean;
  error: string | null;
  /** True when the chosen vault was saved with a password by an older version of Uriel. */
  needsLegacyPassword?: boolean;
  onApproveStoreVault: (password?: string) => void;
  onApproveIndexedDb: (password?: string) => void;
  onApproveDiskFile: (password?: string) => void;
  onApproveCreateVault?: () => void;
  onDeclineStartFresh: () => void;
}

export const VaultReloadModal: React.FC<VaultReloadModalProps> = ({
  ownerEmail, hasStoreVaultFile, hasIndexedDbSnapshot, savedAt, busy, error, needsLegacyPassword = false,
  onApproveStoreVault, onApproveIndexedDb, onApproveDiskFile, onApproveCreateVault, onDeclineStartFresh,
}) => {
  const [password, setPassword] = useState('');
  return (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="vault-reload-title">
    <div className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="brand-dial"><ShieldAlert size={18} /></div>
        <div>
          <div className="eyebrow">Saved Vault Found</div>
          <h2 id="vault-reload-title" style={{ fontSize: '1.2rem' }}>Reload Your Saved Vault?</h2>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
        Uriel asks every time before it reloads saved data for{' '}
        <strong className="font-mono">{ownerEmail}</strong>.
      </p>
      {(hasStoreVaultFile || hasIndexedDbSnapshot) && (
        <div style={{ padding: 11, borderRadius: 10, background: 'var(--accent-emerald-soft)', border: '1px solid var(--accent-emerald)', fontSize: '0.82rem' }}>
          <strong>{isProtected() ? 'Your Encrypted Data' : hasStoreVaultFile ? 'store/vault.dsv Found' : 'Browser Vault Found'}</strong>
          <div className="font-mono" style={{ fontSize: '0.75rem', marginTop: 2 }}>
            Last save: {savedAt ? new Date(savedAt).toLocaleString() : 'Unknown'}
          </div>
        </div>
      )}
      {error && (
        <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', border: '1px solid var(--accent-crimson)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>
          {error}
        </div>
      )}
      {needsLegacyPassword && (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.82rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><KeyRound size={14} /> Old vault password</span>
          <input type="password" className="input" value={password} autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} placeholder="Password from the older version of Uriel" />
        </label>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {!hasStoreVaultFile && !hasIndexedDbSnapshot && onApproveCreateVault && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={onApproveCreateVault} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> Create a New store/vault.dsv
          </button>
        )}
        {hasStoreVaultFile && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onApproveStoreVault(password || undefined)} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> {isProtected() ? 'Reload My Saved Data' : 'Reload store/vault.dsv'}
          </button>
        )}
        {hasIndexedDbSnapshot && (
          <button type="button" className={hasStoreVaultFile ? 'btn' : 'btn btn-primary'} disabled={busy} onClick={() => onApproveIndexedDb(password || undefined)} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> Reload Browser Vault
          </button>
        )}
        <button type="button" className="btn" disabled={busy} onClick={() => onApproveDiskFile(password || undefined)} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
          <FolderOpen size={16} /> Pick Another .dsv File from Disk
        </button>
        <button type="button" className="btn" disabled={busy} onClick={onDeclineStartFresh} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
          <RefreshCw size={16} /> Skip Reload: Start with Clean Defaults
        </button>
      </div>
    </div>
  </div>
);
};
