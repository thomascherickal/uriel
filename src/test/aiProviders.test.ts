import { describe, expect, it, vi, beforeEach } from 'vitest';
import { runSupervisorBriefing } from '../lib/aiClient';
import { createThomasDefaultState } from '../data/presets';

describe('aiClient Ollama & OpenAI-compatible providers', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('calls Ollama local API and handles empty & HTTP errors', async () => {
    const state = createThomasDefaultState();
    const ollama = { ...state.aiProviders.find((p) => p.id === 'ollama')!, permissionGranted: true };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ message: { content: 'Local!' } }) }));
    expect((await runSupervisorBriefing(ollama, state, 'Go')).summary).toBe('Local!');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect((await runSupervisorBriefing(ollama, state, 'Go')).summary).toBe('No response text.');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(runSupervisorBriefing(ollama, state, 'Go')).rejects.toThrow(/HTTP 500/);
  });

  it('calls OpenAI-compatible APIs (ChatGPT/Grok) and handles empty & HTTP errors', async () => {
    const state = createThomasDefaultState();
    const chatgpt = { ...state.aiProviders.find((p) => p.id === 'chatgpt')!, permissionGranted: true, apiKey: 'sk-test' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: 'GPT!' } }] }) }));
    expect((await runSupervisorBriefing(chatgpt, state, 'Go')).summary).toBe('GPT!');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect((await runSupervisorBriefing(chatgpt, state, 'Go')).summary).toBe('No response text.');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    await expect(runSupervisorBriefing(chatgpt, state, 'Go')).rejects.toThrow(/HTTP 429/);
  });
});
