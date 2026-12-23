import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultAiProviders } from '../../data/presets/aiDefaults';
import { parseModelsResponse } from '../../lib/ai/modelCatalog';
import { callOpenAiCompatibleProvider } from '../../lib/ai/providers';
import { connectOpenRouter, fetchOpenRouterModels, getOpenRouter, setOpenRouterModels, testOpenRouterKey } from '../../services/openrouter';

afterEach(() => vi.unstubAllGlobals());

describe('OpenRouter service', () => {
  it('turns OpenRouter on as the only default when a key is saved, and off when it is cleared', () => {
    const base = createDefaultAiProviders().map((p) => (p.id === 'claude' ? { ...p, isDefault: true } : p));
    const on = connectOpenRouter(base, ' sk-or-1 ');
    expect(getOpenRouter(on)).toMatchObject({ apiKey: 'sk-or-1', permissionGranted: true, isDefault: true });
    expect(on.filter((p) => p.isDefault).map((p) => p.id)).toEqual(['openrouter']);
    const off = connectOpenRouter(on, '  ');
    expect(getOpenRouter(off)).toMatchObject({ apiKey: '', permissionGranted: false, isDefault: false });
    expect(off.find((p) => p.id === 'claude')?.isDefault).toBe(false);
    const kept = connectOpenRouter(base, '');
    expect(kept.find((p) => p.id === 'claude')?.isDefault).toBe(true);
  });

  it('stores the model list and the chosen model', () => {
    const base = createDefaultAiProviders();
    const a = setOpenRouterModels(base, ['x/a', 'x/b']);
    expect(getOpenRouter(a)).toMatchObject({ availableModels: ['x/a', 'x/b'], defaultModel: 'anthropic/claude-sonnet-5-5' });
    expect(getOpenRouter(setOpenRouterModels(a, ['x/a', 'x/b'], 'x/b'))?.defaultModel).toBe('x/b');
  });

  it('fetches every model, not just the first 60', async () => {
    const data = Array.from({ length: 400 }, (_, i) => ({ id: `v/m${i}` }));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ data }) })));
    expect(await fetchOpenRouterModels()).toHaveLength(400);
    expect(parseModelsResponse('claude', { data })).toHaveLength(60);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    expect(await fetchOpenRouterModels()).toEqual([]);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await fetchOpenRouterModels()).toEqual([]);
  });

  it('checks a key as valid, invalid or unreachable', async () => {
    const f = vi.fn(async () => ({ ok: true })); vi.stubGlobal('fetch', f);
    expect(await testOpenRouterKey(' k ')).toBe('valid');
    expect(f).toHaveBeenCalledWith('https://openrouter.ai/api/v1/auth/key', { headers: { authorization: 'Bearer k' } });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    expect(await testOpenRouterKey('k')).toBe('invalid');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await testOpenRouterKey('k')).toBe('unreachable');
  });

  it('sends OpenRouter app headers only to OpenRouter', async () => {
    const f = vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'hi' } }] }) })); vi.stubGlobal('fetch', f);
    const [router, grok] = [getOpenRouter(createDefaultAiProviders())!, createDefaultAiProviders().find((p) => p.id === 'grok')!];
    await callOpenAiCompatibleProvider(router, 'q'); await callOpenAiCompatibleProvider(grok, 'q');
    const h = (n: number) => (f.mock.calls[n] as unknown as [string, { headers: Record<string, string> }])[1].headers;
    expect(h(0)['X-Title']).toBe('Uriel'); expect(h(1)['X-Title']).toBeUndefined();
  });
});
