import React, { useMemo, useState } from 'react';
import { AppWindow, Download, FileCode2, ShieldCheck, Smartphone, Terminal } from 'lucide-react';
import type { SupervisorState } from '../types';
import {
  buildDesktopLauncherSnippets,
  buildStandaloneHtmlApp,
  buildStandaloneManifestJson,
  createDefaultStandaloneConfig,
  slugifyAppName,
  type StandaloneAppConfig,
} from '../services/standaloneBuilder';

interface StandaloneBuilderCardProps {
  state: SupervisorState;
  canInstallPwa: boolean;
  onTriggerPwaInstall: () => void;
}

function downloadTextFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const StandaloneBuilderCard: React.FC<StandaloneBuilderCardProps> = ({
  state,
  canInstallPwa,
  onTriggerPwaInstall,
}) => {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4173';
  const [config, setConfig] = useState<StandaloneAppConfig>(() =>
    createDefaultStandaloneConfig(state, origin)
  );
  const [status, setStatus] = useState<string | null>(null);

  const slug = useMemo(() => slugifyAppName(config.appName), [config.appName]);
  const launchers = useMemo(() => buildDesktopLauncherSnippets(config), [config]);

  const handleExportHtml = () => {
    const html = buildStandaloneHtmlApp(state, config);
    downloadTextFile(html, `${slug}-standalone.html`, 'text/html;charset=utf-8');
    setStatus(`Exported ${slug}-standalone.html (zero API keys embedded)`);
  };

  const handleExportManifest = () => {
    const json = buildStandaloneManifestJson(config);
    downloadTextFile(json, `${slug}.webmanifest`, 'application/manifest+json');
    setStatus(`Exported ${slug}.webmanifest`);
  };

  const handleExportLinuxDesktop = () => {
    downloadTextFile(
      launchers.linuxDesktop,
      `${slug}.desktop`,
      'application/x-desktop;charset=utf-8'
    );
    setStatus(`Exported ${slug}.desktop launcher`);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Standalone App Generator · Offline HTML + PWA + Desktop Launcher</div>
          <h2 style={{ fontSize: '1.2rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AppWindow size={18} style={{ color: 'var(--accent-brass)' }} />
            Create Standalone App
          </h2>
        </div>
        <span className="pill pill-emerald">
          <ShieldCheck size={13} /> Strips All API Keys Automatically
        </span>
      </div>

      <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
        Package your personalized Digital Supervisor into a zero-dependency single-file offline{' '}
        <code>.html</code> app, a custom installable PWA manifest, or a native desktop app window
        launcher.
      </p>

      <div className="grid-4">
        <div className="field">
          <label htmlFor="sa-name">Standalone App Name</label>
          <input
            id="sa-name"
            className="input"
            value={config.appName}
            onChange={(e) => setConfig({ ...config, appName: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="sa-short">Short Icon Name</label>
          <input
            id="sa-short"
            className="input"
            value={config.shortName}
            onChange={(e) => setConfig({ ...config, shortName: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="sa-url">Hosted / Local Start URL</label>
          <input
            id="sa-url"
            className="input font-mono"
            value={config.startUrl}
            onChange={(e) => setConfig({ ...config, startUrl: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="sa-color">Theme Color</label>
          <input
            id="sa-color"
            type="color"
            className="input"
            style={{ height: 39, padding: 4 }}
            value={config.themeColor}
            onChange={(e) =>
              setConfig({ ...config, themeColor: e.target.value, backgroundColor: e.target.value })
            }
          />
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={config.includeGmailDigest}
          onChange={(e) => setConfig({ ...config, includeGmailDigest: e.target.checked })}
        />
        Include sanitized Gmail Digest summary in exported standalone app
      </label>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={handleExportHtml}>
          <FileCode2 size={15} /> Download Standalone Offline App (.html)
        </button>
        <button type="button" className="btn" onClick={handleExportManifest}>
          <Download size={15} /> Download Custom PWA Manifest
        </button>
        <button type="button" className="btn" onClick={handleExportLinuxDesktop}>
          <Terminal size={15} /> Download Linux .desktop App
        </button>
        {canInstallPwa && (
          <button type="button" className="btn btn-cobalt" onClick={onTriggerPwaInstall}>
            <Smartphone size={15} /> Install Standalone PWA Now
          </button>
        )}
      </div>

      {status && (
        <div className="pill pill-emerald font-mono" style={{ alignSelf: 'flex-start' }}>
          {status}
        </div>
      )}

      <div className="grid-3">
        <div className="field">
          <label>Linux / Chrome Standalone Window</label>
          <input className="input font-mono" readOnly value={launchers.chromeAppCmd} />
        </div>
        <div className="field">
          <label>macOS Standalone Window</label>
          <input className="input font-mono" readOnly value={launchers.macosAppCmd} />
        </div>
        <div className="field">
          <label>Windows Standalone Window</label>
          <input className="input font-mono" readOnly value={launchers.windowsShortcut} />
        </div>
      </div>
    </div>
  );
};
