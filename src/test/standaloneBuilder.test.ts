import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import {
  buildDesktopLauncherSnippets,
  buildStandaloneHtmlApp,
  buildStandaloneManifestJson,
  createDefaultStandaloneConfig,
  escapeHtml,
  slugifyAppName,
} from '../services/standaloneBuilder';

describe('standaloneBuilder', () => {
  it('creates default standalone config for dark and light themes and blank names', () => {
    const darkState = createThomasDefaultState();
    const darkCfg = createDefaultStandaloneConfig(darkState);
    expect(darkCfg.appName).toBe("Thomas's Digital Supervisor");
    expect(darkCfg.themeColor).toBe('#0B0F17');

    const lightState = {
      ...darkState,
      theme: 'light' as const,
      profile: { ...darkState.profile, name: '   ' },
    };
    const lightCfg = createDefaultStandaloneConfig(lightState, 'https://supervisor.example');
    expect(lightCfg.appName).toBe("My's Digital Supervisor");
    expect(lightCfg.themeColor).toBe('#D9DDE3');
    expect(lightCfg.startUrl).toBe('https://supervisor.example');
  });

  it('slugifies app names and escapes HTML entities safely', () => {
    expect(slugifyAppName("Thomas's Digital Supervisor!")).toBe('thomas-s-digital-supervisor');
    expect(slugifyAppName('!!!')).toBe('digital-supervisor');
    expect(escapeHtml(`<script>"'&</script>`)).toBe('&lt;script&gt;&quot;&#39;&amp;&lt;/script&gt;');
  });

  it('builds valid PWA manifest JSON and desktop launcher snippets with fallbacks', () => {
    const state = createThomasDefaultState();
    const cfg = createDefaultStandaloneConfig(state, 'https://app.local');
    const manifest = JSON.parse(buildStandaloneManifestJson(cfg));
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('https://app.local');
    expect(manifest.icons[0].src).toBe('/icons/icon-dark.svg');

    const emptyManifest = JSON.parse(
      buildStandaloneManifestJson({
        ...cfg,
        appName: '   ',
        shortName: '  ',
        startUrl: '  ',
      })
    );
    expect(emptyManifest.name).toBe('Digital Supervisor');
    expect(emptyManifest.short_name).toBe('Supervisor');
    expect(emptyManifest.start_url).toBe('/');

    const launchers = buildDesktopLauncherSnippets(cfg);
    expect(launchers.linuxDesktop).toContain('[Desktop Entry]');
    expect(launchers.chromeAppCmd).toContain('https://app.local');
    expect(launchers.macosAppCmd).toContain('--app=');
    expect(launchers.windowsShortcut).toContain('msedge');

    const fallbackLaunchers = buildDesktopLauncherSnippets({
      ...cfg,
      appName: '',
      startUrl: '',
    });
    expect(fallbackLaunchers.linuxDesktop).toContain('Name=Digital Supervisor');
    expect(fallbackLaunchers.chromeAppCmd).toContain('http://localhost:4173');
  });

  it('generates a self-contained offline HTML standalone app without leaking API keys', () => {
    const state = createThomasDefaultState();
    state.aiProviders[0].apiKey = 'sk-secret-must-not-leak';
    state.mcpConnectors[0].apiKey = 'mcp-secret-must-not-leak';

    const cfg = createDefaultStandaloneConfig(state);
    const html = buildStandaloneHtmlApp(state, cfg);
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('Thomas&#39;s Digital Supervisor');
    expect(html).not.toContain('sk-secret-must-not-leak');
    expect(html).not.toContain('mcp-secret-must-not-leak');

    const htmlNoMail = buildStandaloneHtmlApp(state, {
      ...cfg,
      appName: '',
      includeGmailDigest: false,
    });
    expect(htmlNoMail).toContain('<title>Digital Supervisor</title>');
  });
});
