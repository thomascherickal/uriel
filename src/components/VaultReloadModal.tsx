import React from 'react';
import { FolderOpen, HardDrive, RefreshCw, ShieldAlert } from 'lucide-react';

interface VaultReloadModalProps {
  ownerEmail: string;
  hasStoreVaultFile: boolean;
  hasIndexedDbSnapshot: boolean;
  savedAt: string | null;
  busy: boolean;
  error: string | null;
  onApproveStoreVault: () => void;
  onApproveIndexedDb: () => void;
  onApproveDiskFile: () => void;
  onApproveCreateVault?: () => void;
  onDeclineStartFresh: () => void;
}

export const VaultReloadModal: React.FC<VaultReloadModalProps> = ({
  ownerEmail, hasStoreVaultFile, hasIndexedDbSnapshot, savedAt, busy, error,
  onApproveStoreVault, onApproveIndexedDb, onApproveDiskFile, onApproveCreateVault, onDeclineStartFresh,
}) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="vault-reload-title">
    <div className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="brand-dial"><ShieldAlert size={18} /></div>
        <div>
          <div className="eyebrow">Encrypted Persistence Gate</div>
          <h2 id="vault-reload-title" style={{ fontSize: '1.2rem' }}>Permission to Reload Encrypted Vault</h2>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
        Explicit permission is required on every load before decrypting persistent data for{' '}
        <strong className="font-mono">{ownerEmail}</strong>.
      </p>
      {(hasStoreVaultFile || hasIndexedDbSnapshot) && (
        <div style={{ padding: 11, borderRadius: 10, background: 'var(--accent-emerald-soft)', border: '1px solid var(--accent-emerald)', fontSize: '0.82rem' }}>
          <strong>{hasStoreVaultFile ? 'Encrypted store/vault.dsv Detected' : 'Encrypted Local Vault Detected'}</strong>
          <div className="font-mono" style={{ fontSize: '0.75rem', marginTop: 2 }}>
            Last encrypted save: {savedAt ? new Date(savedAt).toLocaleString() : 'Unknown'}
          </div>
        </div>
      )}
      {error && (
        <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', border: '1px solid var(--accent-crimson)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>
          {error}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {!hasStoreVaultFile && !hasIndexedDbSnapshot && onApproveCreateVault && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={onApproveCreateVault} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> Grant Permission: Create New Encrypted store/vault.dsv
          </button>
        )}
        {hasStoreVaultFile && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={onApproveStoreVault} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> Grant Permission: Decrypt &amp; Reload store/vault.dsv
          </button>
        )}
        {hasIndexedDbSnapshot && (
          <button type="button" className={hasStoreVaultFile ? 'btn' : 'btn btn-primary'} disabled={busy} onClick={onApproveIndexedDb} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
            <HardDrive size={16} /> Grant Permission: Decrypt &amp; Reload Browser Encrypted Vault
          </button>
        )}
        <button type="button" className="btn" disabled={busy} onClick={onApproveDiskFile} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
          <FolderOpen size={16} /> Grant Permission: Pick Another Encrypted .dsv File from Disk
        </button>
        <button type="button" className="btn" disabled={busy} onClick={onDeclineStartFresh} style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
          <RefreshCw size={16} /> Skip Reload: Start Session with Clean Profile Defaults
        </button>
      </div>
    </div>
  </div>
);
