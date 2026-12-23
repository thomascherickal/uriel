import { describe, expect, it, vi } from 'vitest';
import { askAiAssistant, NO_AI_CONNECTED, pickAssistantProvider } from '../lib/ai/assistant';
import { callOpenAiCompatibleProvider } from '../lib/ai/providers';
import { createThomasDefaultState } from '../data/presets';
import { startSpeechCapture, type SpeechWindowLike } from '../services/voice/speechRecognition';

describe('100% branch coverage for Local AI, Assistant, and Speech', () => {
  it('covers the local OpenAI-compatible zero-key header', async () => {
    const state = createThomasDefaultState();
    const llama = state.aiProviders.find((p) => p.id === 'llamacpp')!;
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ choices: [{ message: { content: 'Local GGUF reply' } }] }), { status: 200 }),
    );
    const res = await callOpenAiCompatibleProvider({ ...llama, apiKey: '' }, 'hello');
    expect(res.summary).toBe('Local GGUF reply');
  });

  it('covers pickAssistantProvider, and askAiAssistant live + fallback', async () => {
    const state = createThomasDefaultState();
    const withDefaults = state.aiProviders.map((p) => (p.id === 'claude' ? { ...p, isDefault: true, permissionGranted: true } : p));
    expect(pickAssistantProvider([], 'auto')).toBeNull();
    expect(pickAssistantProvider(withDefaults, 'auto')?.isDefault).toBe(true);
    const noDefault = withDefaults.map((p) => ({ ...p, isDefault: false }));
    expect(pickAssistantProvider(noDefault, 'auto')?.permissionGranted).toBe(true);
    const nonePermitted = state.aiProviders.map((p) => ({ ...p, permissionGranted: false, isDefault: false }));
    expect(pickAssistantProvider(nonePermitted, 'auto')?.id).toBe(state.aiProviders[0].id);
    expect(pickAssistantProvider([], 'llamacpp')).toBeNull();

    const unpermitted = await askAiAssistant({ ...state, aiProviders: nonePermitted }, 'Overview', 'status', 'auto');
    expect(unpermitted).toEqual({ providerName: 'Uriel', summary: NO_AI_CONNECTED, error: true });

    const ok = await askAiAssistant({ ...state, aiProviders: withDefaults }, 'Overview', 'status', 'auto');
    expect(ok.summary.length).toBeGreaterThan(0);

    const enabledLlama = state.aiProviders.map((p) => (p.id === 'llamacpp' ? { ...p, permissionGranted: true } : p));
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('conn refused'));
    const caught = await askAiAssistant({ ...state, aiProviders: enabledLlama }, 'Overview', 'status', 'llamacpp');
    expect(caught.providerName).toContain('error');
    expect(caught.error).toBe(true);
    expect(caught.summary).not.toMatch(/Offline answer|Executive Briefing/);
  });

  it('covers speech recognition onerror and empty transcript branches', () => {
    const holder: { inst?: { onresult: ((e: unknown) => void) | null; onerror: ((e: { error?: string }) => void) | null } } = {};
    class FakeSpeech {
      lang = ''; interimResults = false; continuous = false;
      onresult = null; onerror = null; onend = null;
      stop = vi.fn();
      start() { holder.inst = this as unknown as NonNullable<typeof holder.inst>; }
    }
    const win: SpeechWindowLike = { SpeechRecognition: FakeSpeech as unknown as SpeechWindowLike['SpeechRecognition'] };
    const onTranscript = vi.fn();
    const onError = vi.fn();
    startSpeechCapture({ onTranscript, onError, win });
    holder.inst?.onresult?.({ results: [{ 0: { transcript: '   ' } }] });
    expect(onTranscript).not.toHaveBeenCalled();
    holder.inst?.onerror?.({ error: 'not-allowed' });
    expect(onError).toHaveBeenCalledWith('Voice error: not-allowed');
    holder.inst?.onerror?.({});
    expect(onError).toHaveBeenCalledWith('Voice capture failed.');
  });
});
