import React from 'react';
import { Download, FileCode2, Smartphone, Terminal } from 'lucide-react';

interface StandaloneActionsProps {
  launchers: { chromeAppCmd: string; macosAppCmd: string; windowsShortcut: string };
  canInstallPwa: boolean;
  status: string | null;
  onExportHtml: () => void;
  onExportManifest: () => void;
  onExportDesktop: () => void;
  onTriggerPwaInstall: () => void;
}

export const StandaloneActions: React.FC<StandaloneActionsProps> = ({
  launchers, canInstallPwa, status, onExportHtml, onExportManifest, onExportDesktop, onTriggerPwaInstall,
}) => (
  <>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button type="button" className="btn btn-primary" onClick={onExportHtml}>
        <FileCode2 size={15} /> Download Standalone Offline App (.html)
      </button>
      <button type="button" className="btn" onClick={onExportManifest}>
        <Download size={15} /> Download Custom PWA Manifest
      </button>
      <button type="button" className="btn" onClick={onExportDesktop}>
        <Terminal size={15} /> Download Linux .desktop App
      </button>
      {canInstallPwa && (
        <button type="button" className="btn btn-cobalt" onClick={onTriggerPwaInstall}>
          <Smartphone size={15} /> Install Standalone PWA Now
        </button>
      )}
    </div>
    {status && <div className="pill pill-emerald font-mono" style={{ alignSelf: 'flex-start' }}>{status}</div>}
    <div className="grid-3">
      <div className="field"><label>Linux / Chrome Window</label><input className="input font-mono" readOnly value={launchers.chromeAppCmd} /></div>
      <div className="field"><label>macOS Window</label><input className="input font-mono" readOnly value={launchers.macosAppCmd} /></div>
      <div className="field"><label>Windows Window</label><input className="input font-mono" readOnly value={launchers.windowsShortcut} /></div>
    </div>
  </>
);
