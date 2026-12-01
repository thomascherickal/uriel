import { describe, expect, it, vi, beforeEach } from 'vitest';
import { runSupervisorBriefing } from '../lib/aiClient';
import { createThomasDefaultState } from '../data/presets';

describe('aiClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects when permission is not granted', async () => {
    const state = createThomasDefaultState();
    const provider = { ...state.aiProviders[0], permissionGranted: false };
    await expect(runSupervisorBriefing(provider, state, 'Plan today')).rejects.toThrow(
      /Permission not granted/i
    );
  });

  it('runs deterministic offline supervisor engine when API key is blank', async () => {
    const state = createThomasDefaultState();
    const claude = state.aiProviders.find((p) => p.id === 'claude')!;
    const res = await runSupervisorBriefing(claude, state, 'Prioritize today');
    expect(res.mode).toBe('local-engine');
    expect(res.summary).toContain('Top 3 Non-Negotiable Milestones');

    // Empty state branches
    const emptyState = {
      ...state,
      projects: [],
      weeklyQuotas: [],
      habits: [],
      gmailDigest: [],
    };
    const emptyRes = await runSupervisorBriefing(claude, emptyState, 'Empty check');
    expect(emptyRes.summary).toContain('Add your first anchor project');
    expect(emptyRes.summary).toContain('All daily habits completed');
    expect(emptyRes.summary).toContain('No urgent unhandled emails');
  });

  it('calls Claude live API and handles empty content & HTTP error', async () => {
    const state = createThomasDefaultState();
    const claude = { ...state.aiProviders.find((p) => p.id === 'claude')!, apiKey: 'sk-ant-test' };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ content: [{ text: 'Claude briefing!' }, {}] }),
      })
    );
    const res = await runSupervisorBriefing(claude, state, 'Audit book');
    expect(res.mode).toBe('live-api');
    expect(res.summary).toContain('Claude briefing!');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const emptyRes = await runSupervisorBriefing(claude, state, 'Audit book');
    expect(emptyRes.summary).toBe('No response text.');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(runSupervisorBriefing(claude, state, 'Audit book')).rejects.toThrow(/HTTP 401/);
  });

  it('calls Gemini live API and handles empty content & HTTP error', async () => {
    const state = createThomasDefaultState();
    const gemini = { ...state.aiProviders.find((p) => p.id === 'gemini')!, apiKey: 'AIza-test' };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'Gemini briefing!' }, {}] } }],
        }),
      })
    );
    const res = await runSupervisorBriefing(gemini, state, 'Audit RAG');
    expect(res.summary).toContain('Gemini briefing!');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const emptyRes = await runSupervisorBriefing(gemini, state, 'Audit RAG');
    expect(emptyRes.summary).toBe('No response text.');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(runSupervisorBriefing(gemini, state, 'Audit RAG')).rejects.toThrow(/HTTP 403/);
  });

  it('calls Ollama live API and handles empty content & HTTP error', async () => {
    const state = createThomasDefaultState();
    const ollama = {
      ...state.aiProviders.find((p) => p.id === 'ollama')!,
      permissionGranted: true,
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ message: { content: 'Ollama local briefing!' } }),
      })
    );
    const res = await runSupervisorBriefing(ollama, state, 'Local check');
    expect(res.summary).toBe('Ollama local briefing!');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const emptyRes = await runSupervisorBriefing(ollama, state, 'Local check');
    expect(emptyRes.summary).toBe('No response text.');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(runSupervisorBriefing(ollama, state, 'Local check')).rejects.toThrow(/HTTP 500/);
  });

  it('calls OpenAI-compatible APIs (ChatGPT/Grok) and handles empty content & HTTP error', async () => {
    const state = createThomasDefaultState();
    const chatgpt = { ...state.aiProviders.find((p) => p.id === 'chatgpt')!, apiKey: 'sk-test' };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'ChatGPT briefing!' } }] }),
      })
    );
    const res = await runSupervisorBriefing(chatgpt, state, 'Plan apps');
    expect(res.summary).toBe('ChatGPT briefing!');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const emptyRes = await runSupervisorBriefing(chatgpt, state, 'Plan apps');
    expect(emptyRes.summary).toBe('No response text.');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    await expect(runSupervisorBriefing(chatgpt, state, 'Plan apps')).rejects.toThrow(/HTTP 429/);
  });
});
