import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/polish.css', 'utf8');
const splash = readFileSync('src/styles/splashAurora.css', 'utf8');

describe('aurora styling covers every theme', () => {
  it.each(['light', 'dark', 'playful', 'professional', 'artistic', 'techno'])('%s defines three aurora colours', (t) => {
    const rule = css.split('\n').find((l) => l.includes(t === 'light' ? ':root, [data-theme=\'light\']' : `[data-theme='${t}']`)) ?? '';
    expect(rule).toMatch(/--aurora-a: #\w+; --aurora-b: #\w+; --aurora-c: #\w+/);
  });

  it('splash uses the aurora tokens and respects reduced motion', () => {
    expect(splash).toContain('var(--aurora)');
    expect(splash).toContain('prefers-reduced-motion');
  });
});
