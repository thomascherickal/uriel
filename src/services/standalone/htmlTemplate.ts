import type { SupervisorState } from '../../types';
import { escapeHtml, slugifyAppName, type StandaloneAppConfig } from './config';

const STANDALONE_CSS =
  ':root,[data-theme="dark"]{color-scheme:dark;--bg:#0b0f17;--card:#121826;--ink:#f1f5f9;--muted:#94a3b8;--accent:#e09f52;--border:rgba(148,163,184,.18)}' +
  '[data-theme="light"]{color-scheme:light;--bg:#f4f6f9;--card:#fff;--ink:#0f172a;--muted:#475569;--accent:#b87333;--border:rgba(15,23,42,.12)}' +
  '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,sans-serif;padding:20px}' +
  '.wrap{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:16px}' +
  '.hdr,.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:16px}' +
  '.hdr{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}' +
  '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}' +
  'h1,h2{margin:0}.muted{color:var(--muted);font-size:.85rem}' +
  'button{background:var(--accent);color:#0b0f17;border:none;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer}' +
  'button.sec{background:transparent;color:var(--ink);border:1px solid var(--border)}' +
  '.row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border)}' +
  '.row:last-child{border-bottom:none}.done{text-decoration:line-through;opacity:.6}';

const STANDALONE_JS =
  'function load(){try{const r=localStorage.getItem(KEY);return r?JSON.parse(r):structuredClone(INITIAL);}catch{return structuredClone(INITIAL);}}' +
  'let data=load();function save(){localStorage.setItem(KEY,JSON.stringify(data));render();}' +
  'document.getElementById("theme-btn").onclick=()=>{data.theme=data.theme==="dark"?"light":"dark";save();};' +
  'document.getElementById("reset-btn").onclick=()=>{data=structuredClone(INITIAL);save();};' +
  'function render(){document.documentElement.dataset.theme=data.theme;const root=document.getElementById("app");root.innerHTML="";' +
  'data.projects.forEach((p,pi)=>{const c=document.createElement("section");c.className="card";' +
  'c.innerHTML="<h2>"+p.name+"</h2><div class=muted>Due "+p.deadline+" · "+p.progressPct+"%</div>";' +
  'p.milestones.forEach((m,mi)=>{const r=document.createElement("div");r.className="row";const l=document.createElement("label");' +
  'l.className=m.done?"done":"";const cb=document.createElement("input");cb.type="checkbox";cb.checked=!!m.done;' +
  'cb.onchange=()=>{data.projects[pi].milestones[mi].done=cb.checked;save();};l.append(cb," "+m.title);r.append(l);c.append(r);});root.append(c);});' +
  'const hc=document.createElement("section");hc.className="card";hc.innerHTML="<h2>Daily Non-Negotiables</h2>";' +
  'data.habits.forEach((h,hi)=>{const r=document.createElement("div");r.className="row";const s=document.createElement("span");' +
  's.textContent=h.label+" ("+h.currentValue+"/"+h.targetValue+" "+h.unit+")";const b=document.createElement("button");b.type="button";b.textContent="+Log";' +
  'b.onclick=()=>{data.habits[hi].currentValue+=(h.targetValue>=100?30:1);save();};r.append(s,b);hc.append(r);});root.append(hc);}render();';

export function buildStandaloneHtmlApp(
  state: SupervisorState,
  config: StandaloneAppConfig
): string {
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
    dailySchedule: { timeOfDay: state.dailySchedule.timeOfDay, enabled: state.dailySchedule.enabled },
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
  <style>${STANDALONE_CSS}</style>
</head>
<body>
  <div class="wrap">
    <header class="hdr">
      <div><h1>${safeTitle}</h1><div class="muted">${safeRole} · Offline Standalone App</div></div>
      <div style="display:flex;gap:8px">
        <button id="theme-btn" class="sec" type="button">Toggle Theme</button>
        <button id="reset-btn" class="sec" type="button">Reset Snapshot</button>
      </div>
    </header>
    <main id="app" class="grid"></main>
  </div>
  <script>const INITIAL=${embeddedJson};const KEY=${JSON.stringify(storageKey)};${STANDALONE_JS}</script>
</body>
</html>`;
}
