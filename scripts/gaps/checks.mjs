// Static rule checks from AGENTS.md. Each returns a list of { priority, area, text }.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MD_EXCEPTIONS = new Set(['AGENTS.md', 'CONTEXT.md', 'GEMINI.md', 'CLAUDE.md', 'SKILL.md', 'Next_Steps.md', 'Last_Commit_Report.md']);
const SKIP = new Set(['node_modules', 'dist', 'coverage', '.git']);
const gap = (priority, area, text) => ({ priority, area, text });

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

export function staticChecks(root, facts) {
  const gaps = [];
  const files = walk(root).map((f) => path.relative(root, f));
  for (const f of files.filter((x) => /\.(m?js|tsx?|css)$/.test(x))) {
    const n = fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/).length;
    if (n > 100) gaps.push(gap(1, 'Line limit', `\`${f}\` has ${n} lines (max 100).`));
  }
  for (const f of files.filter((x) => x.endsWith('.md'))) {
    const base = path.basename(f);
    if (!MD_EXCEPTIONS.has(base) && !/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(base)) gaps.push(gap(3, 'Naming', `\`${f}\` is not kebab-case.`));
  }
  for (const req of ['.nvmrc', '.gitignore', 'CLAUDE.md', 'AGENTS.md', 'CONTEXT.md']) {
    if (!fs.existsSync(path.join(root, req))) gaps.push(gap(2, 'Repo hygiene', `\`${req}\` is missing.`));
  }
  const autoOn = facts.providers.filter((p) => p.isDefault || p.permissionGranted).map((p) => p.id);
  if (autoOn.length) gaps.push(gap(1, 'AI opt-in', `Providers on by default: ${autoOn.join(', ')}.`));
  if (facts.aiCount !== 16) gaps.push(gap(2, 'AI providers', `${facts.aiCount} providers, AGENTS.md requires 16.`));
  if (facts.mcpCount < 100) gaps.push(gap(2, 'MCP', `Only ${facts.mcpCount} MCP connectors (need 100+).`));
  const preGranted = facts.connectors.filter((c) => (c.grantedAiServices ?? []).length).length;
  if (preGranted) gaps.push(gap(1, 'AI opt-in', `${preGranted} MCP connectors pre-grant AI services before any AI is connected.`));
  const docs = ['readme.md', 'package.json', 'AGENTS.md'].map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')]);
  for (const [f, text] of docs) {
    for (const m of text.matchAll(/(\d+)\s+(?:opt-in\s+)?AI providers/gi)) {
      if (Number(m[1]) !== facts.aiCount) gaps.push(gap(2, 'Stale docs', `\`${f}\` says "${m[0]}" but the catalog has ${facts.aiCount}.`));
    }
    for (const m of text.matchAll(/(\d+)\s+MCP connectors/gi)) {
      if (Number(m[1]) !== facts.mcpCount) gaps.push(gap(2, 'Stale docs', `\`${f}\` says "${m[0]}" but the catalog has ${facts.mcpCount}.`));
    }
    for (const m of text.matchAll(/(\d+)\s+role presets/gi)) {
      if (Number(m[1]) !== facts.roleCount) gaps.push(gap(2, 'Stale docs', `\`${f}\` says "${m[0]}" but there are ${facts.roleCount}.`));
    }
  }
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n');
  for (const f of tracked.filter((x) => /\.(dsv|env)$|(^|\/)\.env/.test(x) && x !== 'store/vault.skeleton.dsv')) {
    gaps.push(gap(2, 'Secrets', `\`${f}\` is committed to git. Personalized vaults must stay out of Git; only store/vault.skeleton.dsv is tracked.`));
  }
  const skeleton = path.join(root, 'store/vault.skeleton.dsv');
  if (!fs.existsSync(skeleton)) gaps.push(gap(2, 'Vault', '`store/vault.skeleton.dsv` is missing, so new users have no fresh-start skeleton.'));
  else if (/ciphertext|"salt"/.test(fs.readFileSync(skeleton, 'utf8'))) gaps.push(gap(1, 'Vault', '`store/vault.skeleton.dsv` contains vault data. It must stay an empty skeleton.'));
  return gaps;
}
