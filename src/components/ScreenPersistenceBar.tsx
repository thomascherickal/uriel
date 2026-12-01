import React from 'react';
import { Download, FolderOpen, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import type { ScreenKey } from '../types';

interface ScreenPersistenceBarProps {
  screenKey: ScreenKey;
  screenLabel: string;
  lastSavedAt: string | null;
  statusMessage: string | null;
  onSaveSlice: (screenKey: ScreenKey) => void;
  onLoadSlice: (screenKey: ScreenKey) => void;
  onResetSlice: (screenKey: ScreenKey) => void;
  onExportDiskVault: () => void;
  onImportDiskVault: () => void;
}

export const ScreenPersistenceBar: React.FC<ScreenPersistenceBarProps> = ({
  screenKey,
  screenLabel,
  lastSavedAt,
  statusMessage,
  onSaveSlice,
  onLoadSlice,
  onResetSlice,
  onExportDiskVault,
  onImportDiskVault,
}) => {
  return (
    <div className="persistence-bar no-print" aria-label={`${screenLabel} encrypted persistence controls`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="pill pill-emerald">
          <ShieldCheck size={13} /> AES-256-GCM
        </span>
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{screenLabel}</span>
        <span className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
          {statusMessage
            ? statusMessage
            : lastSavedAt
            ? `Saved ${new Date(lastSavedAt).toLocaleTimeString()}`
            : 'Unsaved session'}
        </span>
      </div>

      <div className="persistence-actions">
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={() => onSaveSlice(screenKey)}
          title="Encrypt and save this screen slice into your vault"
        >
          <Save size={14} /> Save Screen
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onLoadSlice(screenKey)}
          title="Reload this screen slice from your last encrypted vault snapshot"
        >
          <FolderOpen size={14} /> Load Screen
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onClick={() => onResetSlice(screenKey)}
          title="Reset this screen slice to defaults"
        >
          <RotateCcw size={14} /> Reset
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onExportDiskVault}
          title="Write full encrypted .dsv vault to disk"
        >
          <Download size={14} /> Save .dsv to Disk
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onImportDiskVault}
          title="Decrypt and import .dsv vault from disk"
        >
          <FolderOpen size={14} /> Load .dsv
        </button>
      </div>
    </div>
  );
};
