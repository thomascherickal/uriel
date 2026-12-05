import { describe, expect, it } from 'vitest';
import {
  applySliceFromSnapshot, buildProgressReportJson, buildProgressReportMarkdown,
  computeCompositeScore, getDefaultAiSummary, resetSliceToDefaults, toggleDefaultAiProvider,
} from '../services/supervisorState';
import { createDefaultAiProviders, createThomasDefaultState, mergeRolePresets, ROLE_PRESETS } from '../data/presets';
import { buildAntigravityMcpBridgeJson, createDefaultMcpConnectors } from '../data/mcpCatalog';
import type { ScreenKey } from '../types';

describe('slices, reports, presets, and mcpCatalog', () => {
  it('applies and resets every ScreenKey slice', () => {
    const cur = createThomasDefaultState();
    const saved = createThomasDefaultState();
    saved.theme = 'light';
    const keys: ScreenKey[] = ['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'wizard', 'settings'];
    for (const key of keys) {
      const loaded = applySliceFromSnapshot(cur, saved, key);
      expect(loaded).toBeTruthy();
      expect(resetSliceToDefaults(loaded, cur, key)).toBeTruthy();
    }
  });

  it('builds Markdown & JSON progress reports and manages Claude + Gemini dual defaults', () => {
    const state = createThomasDefaultState();
    state.projects[0].milestones[0].done = true;
    expect(computeCompositeScore({})).toBe(0);
    expect(computeCompositeScore({ a: 80, b: 90 })).toBe(85);
    expect(buildProgressReportMarkdown(state, { Book: 80 }, 80, '2026-12-01')).toContain('- [x]');
    expect(buildProgressReportMarkdown(state, { Book: 80 }, 80)).toContain('80%');
    expect(JSON.parse(buildProgressReportJson(state, { Book: 80 }, 80, '2026-12-01')).avgScore).toBe(80);
    expect(JSON.parse(buildProgressReportJson(state, { Book: 80 }, 80)).avgScore).toBe(80);

    const providers = createDefaultAiProviders();
    expect(getDefaultAiSummary(providers)).toBe('Claude + Gemini');
    expect(getDefaultAiSummary(providers.map((p) => ({ ...p, isDefault: false })))).toBe('Claude + Gemini');
    const one = toggleDefaultAiProvider(providers, 'gemini');
    expect(getDefaultAiSummary(one)).toBe('Claude');
    expect(getDefaultAiSummary(toggleDefaultAiProvider(one, 'claude'))).toBe('Claude');
    expect(getDefaultAiSummary(toggleDefaultAiProvider(one, 'gemini'))).toBe('Claude + Gemini');
  });

  it('ships 100 role presets across 10 categories, merges multi-select roles, and exports 108 MCP tools bridge JSON', () => {
    expect(ROLE_PRESETS).toHaveLength(100);
    expect(mergeRolePresets([]).projects).toEqual([]);
    expect(mergeRolePresets(['custom']).projects).toEqual([]);
    expect(mergeRolePresets(['nonexistent' as never]).roleTitle).toBe('Personal Uriel');
    expect(mergeRolePresets(['custom', 'cto']).roleTitle).toBe('Chief Technology Officer (CTO)');
    const merged = mergeRolePresets(['cto', 'caio', 'youtuber', 'cto']);
    expect(merged.projects.length).toBeGreaterThanOrEqual(3);

    const tools = createDefaultMcpConnectors();
    expect(tools).toHaveLength(108);
    expect(JSON.parse(buildAntigravityMcpBridgeJson(tools)).antigravityCrudBridge).toBe(true);
  });
});
