import React, { useMemo, useState } from 'react';
import { AppWindow, ShieldCheck } from 'lucide-react';
import type { SupervisorState } from '../types';
import {
  buildDesktopLauncherSnippets,
  buildStandaloneHtmlApp,
  buildStandaloneManifestJson,
  createDefaultStandaloneConfig,
  slugifyAppName,
  type StandaloneAppConfig,
} from '../services/standaloneBuilder';
import { StandaloneActions } from './StandaloneActions';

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
  state, canInstallPwa, onTriggerPwaInstall,
}) => {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4173';
  const [config, setConfig] = useState<StandaloneAppConfig>(() => createDefaultStandaloneConfig(state, origin));
  const [status, setStatus] = useState<string | null>(null);
  const slug = useMemo(() => slugifyAppName(config.appName), [config.appName]);
  const launchers = useMemo(() => buildDesktopLauncherSnippets(config), [config]);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Standalone App Generator · Offline HTML + PWA + Desktop Launcher</div>
          <h2 style={{ fontSize: '1.2rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AppWindow size={18} style={{ color: 'var(--accent-brass)' }} /> Create Standalone App
          </h2>
        </div>
        <span className="pill pill-emerald"><ShieldCheck size={13} /> Strips All API Keys Automatically</span>
      </div>

      <div className="grid-4">
        <div className="field">
          <label htmlFor="sa-name">Standalone App Name</label>
          <input id="sa-name" className="input" value={config.appName} onChange={(e) => setConfig({ ...config, appName: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="sa-short">Short Icon Name</label>
          <input id="sa-short" className="input" value={config.shortName} onChange={(e) => setConfig({ ...config, shortName: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="sa-url">Hosted / Local Start URL</label>
          <input id="sa-url" className="input font-mono" value={config.startUrl} onChange={(e) => setConfig({ ...config, startUrl: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="sa-color">Theme Color</label>
          <input id="sa-color" type="color" className="input" style={{ height: 39, padding: 4 }} value={config.themeColor} onChange={(e) => setConfig({ ...config, themeColor: e.target.value, backgroundColor: e.target.value })} />
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
        <input type="checkbox" checked={config.includeGmailDigest} onChange={(e) => setConfig({ ...config, includeGmailDigest: e.target.checked })} />
        Include sanitized Gmail Digest summary in exported standalone app
      </label>

      <StandaloneActions
        launchers={launchers}
        canInstallPwa={canInstallPwa}
        status={status}
        onExportHtml={() => { downloadTextFile(buildStandaloneHtmlApp(state, config), `${slug}-standalone.html`, 'text/html;charset=utf-8'); setStatus(`Exported ${slug}-standalone.html`); }}
        onExportManifest={() => { downloadTextFile(buildStandaloneManifestJson(config), `${slug}.webmanifest`, 'application/manifest+json'); setStatus(`Exported ${slug}.webmanifest`); }}
        onExportDesktop={() => { downloadTextFile(launchers.linuxDesktop, `${slug}.desktop`, 'application/x-desktop;charset=utf-8'); setStatus(`Exported ${slug}.desktop`); }}
        onTriggerPwaInstall={onTriggerPwaInstall}
      />
    </div>
  );
};
