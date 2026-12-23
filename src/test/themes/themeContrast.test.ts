import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isLightTheme, loadAccents, loadThemes, over, ratio, solid, type Rgb, type Tokens } from './contrastHelpers';

const themes = loadThemes();
const NAMES = ['light', 'dark', 'playful', 'professional', 'artistic', 'techno'];
const SURFACES = ['--bg-canvas', '--bg-surface', '--bg-elevated'];
const ACCENTS = ['brass', 'cobalt', 'emerald', 'crimson'];
const hovered = (c: string): Rgb => solid(c).map((x) => Math.round(x * 0.95)) as Rgb;
const bg = (t: Tokens, k: string): Rgb => solid(t[k]);
const fail = (label: string, a: Rgb, b: Rgb, min: number) => (ratio(a, b) >= min ? [] : [`${label}: ${ratio(a, b).toFixed(2)} < ${min}`]);

describe('every theme keeps WCAG AA contrast, resting and active', () => {
  it('defines all six themes', () => expect(Object.keys(themes).sort()).toEqual([...NAMES].sort()));

  it.each(NAMES)('%s: text on every background is at least 4.5:1', (n) => {
    const t = themes[n]; const bad: string[] = [];
    for (const k of ['--ink-primary', '--ink-secondary', '--ink-muted']) {
      for (const b of [...SURFACES, '--bg-subtle']) bad.push(...fail(`${k} on ${b}`, solid(t[k]), bg(t, b), 4.5));
    }
    expect(bad).toEqual([]);
  });

  it.each(NAMES)('%s: accent text, pills, active items and borders pass', (n) => {
    const t = themes[n]; const bad: string[] = [];
    for (const s of SURFACES) {
      const base = bg(t, s);
      for (const a of ACCENTS) {
        bad.push(...fail(`${a} on ${s}`, solid(t[`--accent-${a}`]), base, 4.5));
        bad.push(...fail(`${a} pill on ${s}`, solid(t[`--accent-${a}`]), over(t[`--accent-${a}-soft`], base), 4.5));
      }
      bad.push(...fail(`active item on ${s}`, solid(t['--ink-primary']), over(t['--accent-brass-soft'], base), 4.5));
      bad.push(...fail(`control border on ${s}`, solid(t['--border-control']), base, 3));
      bad.push(...fail(`strong border on ${s}`, over(t['--border-strong'], base), base, 3));
    }
    expect(bad).toEqual([]);
  });

  it.each(NAMES)('%s: button text is readable on its button, also when hovered', (n) => {
    const t = themes[n];
    for (const [ink, accent] of [['--btn-primary-ink', '--accent-brass'], ['--btn-cobalt-ink', '--accent-cobalt']]) {
      expect(fail(ink, solid(t[ink]), solid(t[accent]), 4.5)).toEqual([]);
      expect(fail(`${ink} hovered`, solid(t[ink]), hovered(t[accent]), 4.5)).toEqual([]);
    }
  });

  it.each(NAMES)('%s: every selectable accent palette stays readable', (n) => {
    const t = themes[n]; const light = isLightTheme(n); const bad: string[] = [];
    const palette = loadAccents(light);
    expect(Object.keys(palette)).toHaveLength(7);
    for (const [name, hex] of Object.entries(palette)) {
      bad.push(...fail(`${name} button`, solid(t['--btn-primary-ink']), solid(hex), 4.5));
      for (const s of SURFACES) {
        const base = bg(t, s);
        bad.push(...fail(`${name} on ${s}`, solid(hex), base, 4.5));
        bad.push(...fail(`${name} pill on ${s}`, solid(hex), over(`rgba(${solid(hex).join(',')}, 0.14)`, base), 4.5));
      }
    }
    expect(bad).toEqual([]);
  });

  it('colours placeholders and active badges from theme tokens, not fixed colours', () => {
    const controls = readFileSync('src/styles/controls.css', 'utf8');
    const shell = readFileSync('src/styles/shell.css', 'utf8');
    expect(controls).toMatch(/::placeholder \{ color: var\(--ink-muted\)/);
    expect(shell).toMatch(/\.nav-item\.active \.nav-badge \{[^}]*var\(--btn-primary-ink\)/);
    expect(controls).toContain('var(--border-control)');
  });
});

describe('selected buttons never hard-code a dark text colour', () => {
  it('uses theme tokens for text on selected, active and primary items', () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (f === 'test' ? [] : statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : /\.(tsx|css)$/.test(f) ? [`${d}/${f}`] : []));
    const bad = walk('src').filter((f) => /\bcolor:\s*'?#(?:0[0-9a-f]|1[0-4])[0-9a-f]{4}\b/i.test(readFileSync(f, 'utf8')) && !f.endsWith('AppErrorBoundary.tsx') && !/styles\/(tokens|themes|themesBold)\.css$/.test(f));
    expect(bad).toEqual([]);
  });
});
