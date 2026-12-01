import type { SupervisorState } from '../../types';

export interface StandaloneAppConfig {
  appName: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  startUrl: string;
  includeGmailDigest: boolean;
}

export function createDefaultStandaloneConfig(
  state: SupervisorState,
  originUrl = 'http://localhost:4173'
): StandaloneAppConfig {
  const firstName = state.profile.name.trim().split(/\s+/)[0] || 'My';
  return {
    appName: `${firstName}'s Digital Supervisor`,
    shortName: 'Supervisor',
    themeColor: state.theme === 'dark' ? '#0B0F17' : '#D9DDE3',
    backgroundColor: state.theme === 'dark' ? '#0B0F17' : '#D9DDE3',
    startUrl: originUrl,
    includeGmailDigest: true,
  };
}

export function slugifyAppName(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'digital-supervisor';
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneManifestJson(config: StandaloneAppConfig): string {
  return JSON.stringify(
    {
      name: config.appName.trim() || 'Digital Supervisor',
      short_name: config.shortName.trim() || 'Supervisor',
      start_url: config.startUrl.trim() || '/',
      display: 'standalone',
      orientation: 'any',
      background_color: config.backgroundColor,
      theme_color: config.themeColor,
      categories: ['productivity', 'utilities'],
      icons: [
        { src: '/icons/icon-dark.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        { src: '/icons/icon-light.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' },
      ],
    },
    null,
    2
  );
}

export function buildDesktopLauncherSnippets(config: StandaloneAppConfig): {
  linuxDesktop: string;
  chromeAppCmd: string;
  macosAppCmd: string;
  windowsShortcut: string;
} {
  const url = config.startUrl.trim() || 'http://localhost:4173';
  const safeName = config.appName.trim() || 'Digital Supervisor';
  return {
    linuxDesktop: [
      '[Desktop Entry]',
      'Version=1.0',
      'Type=Application',
      `Name=${safeName}`,
      `Exec=google-chrome --app=${url}`,
      'Terminal=false',
      'Categories=Utility;Office;',
    ].join('\n'),
    chromeAppCmd: `google-chrome --app="${url}"`,
    macosAppCmd: `open -na "Google Chrome" --args --app="${url}"`,
    windowsShortcut: `start msedge --app="${url}"`,
  };
}
