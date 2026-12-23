import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { askAiAssistant } from '../../lib/ai/assistant';
import { runSupervisorBriefing } from '../../lib/aiClient';
import { LOCAL_NO_KEY_PROVIDERS } from '../../lib/ai/byok';
import { createThomasDefaultState } from '../../data/presets';
import type { AiProviderConfig } from '../../types';

const state = createThomasDefaultState();
const on = (p: AiProviderConfig, extra: Partial<AiProviderConfig>): AiProviderConfig => ({ ...p, permissionGranted: true, isDefault: true, ...extra });
const ok = () => new Response(JSON.stringify({ choices: [{ message: { content: 'hi' } }], content: [{ text: 'hi' }], candidates: [], message: { content: 'hi' } }), { status: 200 });
let fetchSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => { fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => ok()); });
afterEach(() => vi.restoreAllMocks());

describe.each(state.aiProviders.map((p) => [p.id, p] as const))('%s', (id, base) => {
  const local = LOCAL_NO_KEY_PROVIDERS.has(id);
  it.runIf(local)('local servers run without a key', async () => {
    await runSupervisorBriefing(on(base, { apiKey: '' }), state, 'hi');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
  it.runIf(!local)('cloud providers need the user\'s own key, otherwise the offline engine answers', async () => {
    const res = await runSupervisorBriefing(on(base, { apiKey: '' }), state, 'hi');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(res.mode).toBe('local-engine');
  });
  it('uses only the key the user typed, sent to the provider\'s own address', async () => {
    await runSupervisorBriefing(on(base, { apiKey: 'sk-mine-123' }), state, 'hi');
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url.startsWith(base.endpointUrl)).toBe(true);
    expect(JSON.stringify([url, init])).toContain(local ? '' : 'sk-mine-123');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});

describe('every provider is set up with an API key', () => {
  const cloud = state.aiProviders.filter((p) => !LOCAL_NO_KEY_PROVIDERS.has(p.id));
  it('lists 16 providers: 12 cloud ones with a key field and 4 local servers', () => {
    expect(state.aiProviders).toHaveLength(16);
    expect(cloud).toHaveLength(12);
  });
  it.each(state.aiProviders.map((p) => [p.id, p] as const))('%s has an api key field and starts disconnected with no key', (_id, p) => {
    expect(typeof p.apiKey).toBe('string');
    expect(p.apiKey).toBe('');
    expect(p.permissionGranted).toBe(false);
  });
});

describe('unknown engines', () => {
  it.each(['cli:claude', 'cli:gemini', 'cli:codex', 'unknown-engine'])('%s gets the offline helper and no request', async (target) => {
    const reply = await askAiAssistant(state, 'Home', 'hi', target as never);
    expect(reply.providerName).toBe('Uriel Offline Supervisor');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
