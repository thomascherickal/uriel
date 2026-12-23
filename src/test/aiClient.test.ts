import { describe, expect, it, vi, beforeEach } from 'vitest';
import { runSupervisorBriefing } from '../lib/aiClient';
import { createThomasDefaultState } from '../data/presets';

describe('aiClient core & Claude/Gemini', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('rejects without permission and runs offline engine when key is blank', async () => {
    const state = createThomasDefaultState();
    const claude = { ...state.aiProviders.find((p) => p.id === 'claude')!, permissionGranted: true };
    await expect(runSupervisorBriefing({ ...claude, permissionGranted: false }, state, 'Hi')).rejects.toThrow(/not connected/i);

    const res = await runSupervisorBriefing(claude, state, 'Plan today');
    expect(res.mode).toBe('local-engine');
    expect(res.summary).toContain('Top 3 Non-Negotiable Milestones');

    const empty = { ...state, projects: [], weeklyQuotas: [], habits: [], gmailDigest: [] };
    const emptyRes = await runSupervisorBriefing(claude, empty, 'Empty');
    expect(emptyRes.summary).toContain('Add your first anchor project');
    expect(emptyRes.summary).toContain('All daily habits completed');
  });

  it('calls Claude and Gemini live APIs including empty & error branches', async () => {
    const state = createThomasDefaultState();
    const claude = { ...state.aiProviders.find((p) => p.id === 'claude')!, permissionGranted: true, apiKey: 'sk-ant' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ content: [{ text: 'Claude!' }, {}] }) }));
    expect((await runSupervisorBriefing(claude, state, 'Go')).summary).toContain('Claude!');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect((await runSupervisorBriefing(claude, state, 'Go')).summary).toBe('No response text.');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(runSupervisorBriefing(claude, state, 'Go')).rejects.toThrow(/HTTP 401/);

    const gemini = { ...state.aiProviders.find((p) => p.id === 'gemini')!, permissionGranted: true, apiKey: 'AIza' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Gemini!' }, {}] } }] }) }));
    expect((await runSupervisorBriefing(gemini, state, 'Go')).summary).toContain('Gemini!');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect((await runSupervisorBriefing(gemini, state, 'Go')).summary).toBe('No response text.');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(runSupervisorBriefing(gemini, state, 'Go')).rejects.toThrow(/HTTP 403/);
  });
});
