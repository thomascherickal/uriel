import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { createDefaultSleepTimer, isWithinSleepWindow } from '../../services/sleepTimer';
import { parseCommandInput } from '../../services/commandParser';
import { evaluateAllSlippage } from '../../services/slippage';
import { decryptVault, encryptVault } from '../../lib/crypto';
import { buildStandaloneHtmlApp, createDefaultStandaloneConfig } from '../../services/standaloneBuilder';

describe('Edge-Case Tests — Boundaries, Security & Malformed Inputs', () => {
  it('handles midnight wrap-around and exact boundary minutes in sleepTimer', () => {
    const cfg = createDefaultSleepTimer(); // 22:30 -> 06:30
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 1, 22, 29))).toBe(false);
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 1, 22, 30))).toBe(true);
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 1, 23, 59))).toBe(true);
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 2, 0, 0))).toBe(true);
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 2, 6, 29))).toBe(true);
    expect(isWithinSleepWindow(cfg, new Date(2026, 11, 2, 6, 30))).toBe(false);
    expect(isWithinSleepWindow({ ...cfg, bedtimeStart: '00:00', bedtimeEnd: '00:00' }, new Date(2026, 11, 2, 0, 0))).toBe(false);
  });

  it('handles empty, whitespace, and unknown commandPalette inputs gracefully', () => {
    expect(parseCommandInput('').type).toBe('unknown');
    expect(parseCommandInput('    ').type).toBe('unknown');
    expect(parseCommandInput('do something unsupported 123').type).toBe('unknown');
    expect(parseCommandInput('TOGGLE THEME').type).toBe('toggle-theme');
  });

  it('evaluates slippage safely on empty milestones, past deadlines, and 100% completion', () => {
    const state = createThomasDefaultState();
    state.projects = [
      { ...state.projects[0], id: 'p-empty', deadline: '2026-12-20', progressPct: 100, milestones: [] },
      { ...state.projects[0], id: 'p-empty-2', deadline: '2026-12-25', progressPct: 100, milestones: [] },
      { ...state.projects[0], id: 'p-past', deadline: '2026-11-01', progressPct: 20, milestones: [{ ...state.projects[0].milestones[0], dueDate: '2026-11-01', done: false }] },
    ];
    const items = evaluateAllSlippage(state.projects, new Date(2026, 11, 1, 12, 0));
    expect(items.find((i) => i.projectId === 'p-empty')?.level).toBe('on-track');
    expect(items.find((i) => i.projectId === 'p-past')?.level).toBe('red');
  });

  it('rejects wrong password decryption and strips XSS/API keys in standalone HTML export', async () => {
    const state = createThomasDefaultState();
    state.aiProviders[0].apiKey = 'sk-secret-edge-key';
    const env = await encryptVault(state, 'Correct-Passphrase-99!', state.profile.email);
    await expect(decryptVault(env, 'Wrong-Passphrase-00!')).rejects.toThrow(/.+/);

    const cfg = { ...createDefaultStandaloneConfig(state), appName: '<script>alert(1)</script>' };
    const html = buildStandaloneHtmlApp(state, cfg);
    expect(html).not.toContain('sk-secret-edge-key');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
