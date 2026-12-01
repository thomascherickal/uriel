import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { parseVaultEnvelope } from '../../lib/vaultStore';
import { mergeVaultStates } from '../../services/vaultMerge';
import { countVendorProducts } from '../../services/mcpPermissions';

function hexLuminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
}

describe('Regression Tests — Guarding Fixed Defects & Invariants', () => {
  it('guards against empty or corrupted vault.dsv JSON parse crash', () => {
    expect(() => parseVaultEnvelope('')).toThrow(/empty/i);
    expect(() => parseVaultEnvelope('   \n  ')).toThrow(/empty/i);
    expect(() => parseVaultEnvelope('{bad')).toThrow(/not valid JSON/i);
  });

  it('guards against shared array reference mutations across default state instances', () => {
    const a = createThomasDefaultState();
    const b = createThomasDefaultState();
    a.projects[0].milestones[0].done = true;
    a.habits[0].currentValue = 999;
    expect(b.projects[0].milestones[0].done).toBe(false);
    expect(b.habits[0].currentValue).not.toBe(999);
  });

  it('guards monotonic vaultMerge from overwriting completed milestones or higher habits', () => {
    const local = createThomasDefaultState();
    const remote = createThomasDefaultState();
    local.projects[0].milestones[0].done = true;
    local.habits[0].currentValue = 450;
    remote.projects[0].milestones[1].done = true;
    remote.habits[0].currentValue = 200;

    const merged = mergeVaultStates(local, remote);
    expect(merged.projects[0].milestones[0].done).toBe(true);
    expect(merged.projects[0].milestones[1].done).toBe(true);
    expect(merged.habits[0].currentValue).toBe(450);
  });

  it('guards against legacy retired AI model IDs and Google Calendar default reliance', () => {
    const state = createThomasDefaultState();
    const legacy = ['claude-sonnet-4-20250514', 'gemini-2.5-pro', 'gpt-4.1', 'grok-3'];
    for (const p of state.aiProviders) {
      expect(legacy).not.toContain(p.defaultModel);
    }
    const gcal = state.mcpConnectors.find((c) => c.id === 'gcalendar');
    expect(gcal?.connected).toBe(false);
    expect(countVendorProducts(state.mcpConnectors, 'claude').enabled).toBe(countVendorProducts(state.mcpConnectors, 'claude').total);
    expect(countVendorProducts(state.mcpConnectors, 'gemini').enabled).toBe(countVendorProducts(state.mcpConnectors, 'gemini').total);
  });

  it('guards light mode base light-grey (#d9dde3) and ensures all other light-theme hex colors are darker or equal', () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    const lightBlock = css.split("[data-theme='light']")[1] ?? '';
    expect(lightBlock).toContain('--bg-canvas: #d9dde3;');
    const baseLum = hexLuminance('#d9dde3');
    const hexes = lightBlock.match(/#[0-9a-fA-F]{6}/g) ?? [];
    expect(hexes.length).toBeGreaterThan(8);
    for (const h of hexes) expect(hexLuminance(h)).toBeLessThanOrEqual(baseLum);
  });
});
