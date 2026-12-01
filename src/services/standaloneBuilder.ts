import type { SupervisorState } from '../types';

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
    themeColor: state.theme === 'dark' ? '#0B0F17' : '#F4F6F9',
    backgroundColor: state.theme === 'dark' ? '#0B0F17' : '#F4F6F9',
    startUrl: originUrl,
    includeGmailDigest: true,
  };
}

export function slugifyAppName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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
        {
          src: '/icons/icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any maskable',
        },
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

export function buildStandaloneHtmlApp(
  state: SupervisorState,
  config: StandaloneAppConfig
): string {
  // Sanitize: strip any API keys or secrets before embedding into a standalone offline app.
  const sanitizedSnapshot = {
    appName: config.appName.trim() || 'Digital Supervisor',
    ownerName: state.profile.name,
    roleTitle: state.profile.roleTitle,
    theme: state.theme,
    projects: state.projects,
    weeklyQuotas: state.weeklyQuotas,
    habits: state.habits,
    timeBlocks: state.timeBlocks,
    gmailDigest: config.includeGmailDigest ? state.gmailDigest : [],
    dailySchedule: {
      timeOfDay: state.dailySchedule.timeOfDay,
      enabled: state.dailySchedule.enabled,
    },
    exportedAt: new Date().toISOString(),
  };

  const safeTitle = escapeHtml(sanitizedSnapshot.appName);
  const safeRole = escapeHtml(sanitizedSnapshot.roleTitle);
  const embeddedJson = JSON.stringify(sanitizedSnapshot).replace(/</g, '\\u003c');
  const storageKey = `ds_standalone_${slugifyAppName(sanitizedSnapshot.appName)}`;

  return `<!doctype html>
<html lang="en" data-theme="${state.theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="${escapeHtml(config.themeColor)}" />
  <title>${safeTitle}</title>
  <style>
    :root,[data-theme="dark"]{color-scheme:dark;--bg:#0b0f17;--card:#121826;--ink:#f1f5f9;--muted:#94a3b8;--accent:#e09f52;--ok:#2dd4bf;--border:rgba(148,163,184,.18)}
    [data-theme="light"]{color-scheme:light;--bg:#f4f6f9;--card:#ffffff;--ink:#0f172a;--muted:#475569;--accent:#b87333;--ok:#0f766e;--border:rgba(15,23,42,.12)}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,sans-serif;padding:20px}
    .wrap{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
    .hdr{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:16px 20px;background:var(--card);border:1px solid var(--border);border-radius:14px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
    .card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:16px}
    h1,h2,h3{margin:0}.muted{color:var(--muted);font-size:.85rem}
    button{background:var(--accent);color:#0b0f17;border:none;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer}
    button.sec{background:transparent;color:var(--ink);border:1px solid var(--border)}
    .row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border)}
    .row:last-child{border-bottom:none}.done{text-decoration:line-through;opacity:.6}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hdr">
      <div>
        <h1>${safeTitle}</h1>
        <div class="muted">${safeRole} · Offline Standalone App</div>
      </div>
      <div style="display:flex;gap:8px">
        <button id="theme-btn" class="sec" type="button">Toggle Theme</button>
        <button id="reset-btn" class="sec" type="button">Reset Snapshot</button>
      </div>
    </header>
    <main id="app" class="grid"></main>
  </div>
  <script>
    const INITIAL = ${embeddedJson};
    const KEY = ${JSON.stringify(storageKey)};
    function load(){try{const r=localStorage.getItem(KEY);return r?JSON.parse(r):structuredClone(INITIAL);}catch{return structuredClone(INITIAL);}}
    let data = load();
    function save(){localStorage.setItem(KEY, JSON.stringify(data)); render();}
    document.getElementById('theme-btn').onclick = () => {
      data.theme = data.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = data.theme;
      save();
    };
    document.getElementById('reset-btn').onclick = () => { data = structuredClone(INITIAL); save(); };
    function render(){
      document.documentElement.dataset.theme = data.theme;
      const root = document.getElementById('app');
      root.innerHTML = '';
      data.projects.forEach((p, pi) => {
        const card = document.createElement('section');
        card.className = 'card';
        card.innerHTML = '<h2>' + p.name + '</h2><div class="muted">Due ' + p.deadline + ' · ' + p.progressPct + '%</div>';
        p.milestones.forEach((m, mi) => {
          const row = document.createElement('div');
          row.className = 'row';
          const lbl = document.createElement('label');
          lbl.className = m.done ? 'done' : '';
          const cb = document.createElement('input');
          cb.type = 'checkbox'; cb.checked = !!m.done;
          cb.onchange = () => { data.projects[pi].milestones[mi].done = cb.checked; save(); };
          lbl.append(cb, ' ' + m.title);
          row.append(lbl);
          card.append(row);
        });
        root.append(card);
      });
      const habCard = document.createElement('section');
      habCard.className = 'card';
      habCard.innerHTML = '<h2>Daily Non-Negotiables</h2>';
      data.habits.forEach((h, hi) => {
        const row = document.createElement('div');
        row.className = 'row';
        const span = document.createElement('span');
        span.textContent = h.label + ' (' + h.currentValue + '/' + h.targetValue + ' ' + h.unit + ')';
        const btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = '+Log';
        btn.onclick = () => { data.habits[hi].currentValue += (h.targetValue >= 100 ? 30 : 1); save(); };
        row.append(span, btn);
        habCard.append(row);
      });
      root.append(habCard);
    }
    render();
  </script>
</body>
</html>`;
}
