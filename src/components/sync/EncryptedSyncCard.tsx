import React, { useState } from 'react';
import { CloudDownload, CloudUpload, GitMerge, ShieldCheck } from 'lucide-react';
import type { GistSyncConfig } from '../../types';

interface EncryptedSyncCardProps {
  config: GistSyncConfig;
  onChangeConfig: (next: GistSyncConfig) => void;
  onPushGist: () => Promise<void>;
  onPullAndMergeGist: () => Promise<void>;
  onMergeLocalDiskFile: () => Promise<void>;
}

export const EncryptedSyncCard: React.FC<EncryptedSyncCardProps> = ({
  config,
  onChangeConfig,
  onPushGist,
  onPullAndMergeGist,
  onMergeLocalDiskFile,
}) => {
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">ADR-0001 · Zero-Knowledge Ciphertext Sync &amp; Monotonic Merge</div>
          <h2 style={{ fontSize: '1.15rem', marginTop: 2 }}>
            Encrypted Cross-Device Sync (Private GitHub Gist + .dsv Merge)
          </h2>
        </div>
        <span className="pill pill-emerald">
          <ShieldCheck size={13} /> Ciphertext-Only Transport
        </span>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="gist-token">GitHub Token (gist scope, encrypted in vault)</label>
          <input
            id="gist-token"
            type="password"
            className="input font-mono"
            value={config.githubToken}
            onChange={(e) => onChangeConfig({ ...config, githubToken: e.target.value })}
            placeholder="ghp_..."
          />
        </div>
        <div className="field">
          <label htmlFor="gist-id">Private Gist ID (auto-filled on first push)</label>
          <input
            id="gist-id"
            className="input font-mono"
            value={config.gistId}
            onChange={(e) => onChangeConfig({ ...config, gistId: e.target.value })}
            placeholder="Leave blank to create new private Gist"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void run(onPushGist)}>
          <CloudUpload size={14} /> Push Encrypted Vault to Private Gist
        </button>
        <button type="button" className="btn btn-cobalt btn-sm" disabled={busy} onClick={() => void run(onPullAndMergeGist)}>
          <CloudDownload size={14} /> Pull &amp; Monotonic Merge from Gist
        </button>
        <button type="button" className="btn btn-sm" disabled={busy} onClick={() => void run(onMergeLocalDiskFile)}>
          <GitMerge size={14} /> Merge Another .dsv Disk File
        </button>
      </div>

      {config.lastSyncedAt && (
        <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
          Last cloud sync: {new Date(config.lastSyncedAt).toLocaleString()}
        </span>
      )}
    </div>
  );
};
