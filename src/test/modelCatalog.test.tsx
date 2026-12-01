import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createDefaultAiProviders, createThomasDefaultState } from '../data/presets';
import {
  autoPopulateAllProviderModels, fetchLatestModelsForProvider,
  mergeModelOptions, parseModelsResponse,
} from '../lib/aiClient';
import { AiHub } from '../components/AiHub';

describe('13 AI providers & auto-populated latest model dropdowns', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('ships 13 AI providers including OpenRouter and OpenCode with latest 2026 model names', () => {
    const providers = createDefaultAiProviders();
    expect(providers.length).toBeGreaterThanOrEqual(13);
    const byId = Object.fromEntries(providers.map((p) => [p.id, p]));
    expect(byId.claude.defaultModel).toBe('claude-sonnet-5-5');
    expect(byId.gemini.defaultModel).toBe('gemini-4-carbon');
    expect(byId.chatgpt.defaultModel).toBe('gpt-6.2-astra');
    expect(byId.openrouter.defaultModel).toBe('anthropic/claude-sonnet-5-5');
    expect(byId.opencode.defaultModel).toBe('opencode/claude-sonnet-5-5');
    expect(byId.grok.defaultModel).toBe('grok-4.7');
    expect(byId.deepseek.defaultModel).toBe('deepseek-v4-pro');
  });

  it('parses OpenAI, Gemini, Ollama, Cohere, and array model responses cleanly', () => {
    expect(parseModelsResponse('claude', null)).toEqual([]);
    expect(parseModelsResponse('openai', [{ id: 'gpt-6.2-astra' }, { name: 'gpt-6.1-sol' }, { id: '  ' }])).toEqual(['gpt-6.2-astra', 'gpt-6.1-sol']);
    expect(parseModelsResponse('openrouter', { data: [{ id: 'anthropic/claude-opus-5-5' }, { id: '' }] })).toEqual(['anthropic/claude-opus-5-5']);
    expect(parseModelsResponse('gemini', { models: [{ name: 'models/gemini-4-carbon' }, { id: 'gemini-3.8-flash' }] })).toEqual(['gemini-4-carbon', 'gemini-3.8-flash']);
    expect(parseModelsResponse('ollama', { models: [{ name: 'qwen3.5:27b' }, { name: '' }] })).toEqual(['qwen3.5:27b']);
    expect(parseModelsResponse('other', { unknown: true })).toEqual([]);
    expect(mergeModelOptions('m1', ['m2', 'm1'], ['m3', ''])).toEqual(['m1', 'm2', 'm3']);
  });

  it('auto-populates models from live endpoints and falls back gracefully on errors', async () => {
    const providers = createDefaultAiProviders();
    const claude = { ...providers[0], apiKey: 'sk-ant-test' };
    const gemini = { ...providers[1], apiKey: 'g-key' };
    const openrouter = providers.find((p) => p.id === 'openrouter')!;
    const noEndpoint = { ...providers[2], modelsEndpointUrl: undefined, availableModels: undefined };

    expect((await fetchLatestModelsForProvider(noEndpoint)).source).toBe('catalog');
    expect((await fetchLatestModelsForProvider(providers[0])).source).toBe('catalog');

    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [{ id: 'claude-opus-5-5' }] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ models: [{ name: 'models/gemini-4-neon' }] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [{ id: 'deepseek/deepseek-v4-pro' }] }) })
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [] }) })
      .mockRejectedValueOnce(new Error('offline')));

    expect((await fetchLatestModelsForProvider(claude)).source).toBe('live');
    expect((await fetchLatestModelsForProvider(gemini)).models).toContain('gemini-4-neon');
    expect((await fetchLatestModelsForProvider({ ...openrouter, apiKey: 'or-key' })).source).toBe('live');
    expect((await fetchLatestModelsForProvider(openrouter)).source).toBe('catalog');
    expect((await fetchLatestModelsForProvider(openrouter)).source).toBe('catalog');
    expect((await fetchLatestModelsForProvider(openrouter)).source).toBe('catalog');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const all = await autoPopulateAllProviderModels(providers.slice(0, 3));
    expect(all).toHaveLength(3);
  });

  it('renders auto-populated Latest Model dropdown in AiHub and switches models', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ id: 'claude-opus-5-5' }] }) }));
    const state = createThomasDefaultState();
    const onChange = vi.fn();
    render(<AiHub state={state} onChangeProviders={onChange} />);
    const select = screen.getByRole('combobox', { name: /Latest Model/i });
    await user.selectOptions(select, 'claude-opus-5-5');
    expect(onChange).toHaveBeenCalled();
  });
});
