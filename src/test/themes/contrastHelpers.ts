import { readFileSync } from 'node:fs';

export type Rgb = [number, number, number];
export type Tokens = Record<string, string>;

const css = (f: string) => readFileSync(`src/styles/${f}`, 'utf8');

/** Reads every `[data-theme='x'] { --token: value }` block from the theme stylesheets. */
export function loadThemes(): Record<string, Tokens> {
  const out: Record<string, Tokens> = {};
  for (const f of ['tokens.css', 'themes.css', 'themesBold.css']) {
    for (const m of css(f).matchAll(/((?::root,\s*)?\[data-theme='(\w+)'\])\s*\{([^}]*)\}/g)) {
      const t = (out[m[2]] ??= {});
      for (const d of m[3].matchAll(/(--[\w-]+):\s*([^;]+);/g)) t[d[1]] = d[2].trim();
    }
  }
  return out;
}

export function parse(v: string): { rgb: Rgb; a: number } {
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) return { rgb: [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as Rgb, a: 1 };
  const m = v.match(/rgba?\(([^)]+)\)/)!;
  const p = m[1].split(',').map(Number);
  return { rgb: [p[0], p[1], p[2]], a: p[3] ?? 1 };
}

/** Colour `top` laid over the opaque colour `base`. */
export function over(top: string, base: Rgb): Rgb {
  const { rgb, a } = parse(top);
  return rgb.map((c, i) => Math.round(c * a + base[i] * (1 - a))) as Rgb;
}

const lum = (c: Rgb) => {
  const [r, g, b] = c.map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const solid = (v: string): Rgb => parse(v).rgb;

const LIGHT_THEMES = new Set(['light', 'playful', 'professional']);
export const isLightTheme = (name: string) => LIGHT_THEMES.has(name);

/** The role accent colours users can pick, as `{ name: hex }` for the dark and the light themes. */
export function loadAccents(light: boolean): Record<string, string> {
  const out: Record<string, string> = {};
  const file = css(light ? 'accentsLight.css' : 'accents.css');
  for (const m of file.matchAll(/data-accent='(\w+)'\][^{]*\{\s*--accent-brass:\s*(#[0-9a-f]{6})/gi)) out[m[1]] = m[2];
  return out;
}
