import { describe, expect, it, vi } from 'vitest';
import { getTrialStatus } from '../lib/crypto/trial';
import { askAiAssistant, callLocalCliBridge, pickAssistantProvider } from '../lib/ai/assistant';
import { callOpenAiCompatibleProvider } from '../lib/ai/providers';
import { createThomasDefaultState } from '../data/presets';
import { startSpeechCapture, type SpeechWindowLike } from '../services/voice/speechRecognition';
import type { AuthRecord } from '../types';

describe('100% branch coverage for Trial, Local AI, Assistant, and Speech', () => {
  it('covers trialStartedAt fallback and local OpenAI-compatible zero-key header', async () => {
    const rec: AuthRecord = {
      email: 'a@b.com', displayName: 'A', tier: 'trial', licenseKey: 'DS-TRIAL-14D',
      salt: 's', hash: 'h', iterations: 310000, createdAt: '2026-12-01T00:00:00.000Z',
    };
    expect(getTrialStatus(rec, Date.parse('2026-12-02T00:00:00.000Z')).daysRemaining).toBe(29);

    const state = createThomasDefaultState();
    const llama = state.aiProviders.find((p) => p.id === 'llamacpp')!;
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ choices: [{ message: { content: 'Local GGUF reply' } }] }), { status: 200 }),
    );
    const res = await callOpenAiCompatibleProvider({ ...llama, apiKey: '' }, 'hello');
    expect(res.summary).toBe('Local GGUF reply');
  });

  it('covers pickAssistantProvider, CLI error/empty branches, and askAiAssistant live + fallback', async () => {
    const state = createThomasDefaultState();
    const withDefaults = state.aiProviders.map((p) => (p.id === 'claude' ? { ...p, isDefault: true, permissionGranted: true } : p));
    expect(pickAssistantProvider([], 'auto')).toBeNull();
    expect(pickAssistantProvider(withDefaults, 'auto')?.isDefault).toBe(true);
    const noDefault = withDefaults.map((p) => ({ ...p, isDefault: false }));
    expect(pickAssistantProvider(noDefault, 'auto')?.permissionGranted).toBe(true);
    const nonePermitted = state.aiProviders.map((p) => ({ ...p, permissionGranted: false, isDefault: false }));
    expect(pickAssistantProvider(nonePermitted, 'auto')?.id).toBe(state.aiProviders[0].id);
    expect(pickAssistantProvider([], 'llamacpp')).toBeNull();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ error: 'no cli' }), { status: 502 }));
    await expect(callLocalCliBridge('codex', 'hi')).rejects.toThrow('no cli');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 500 }));
    await expect(callLocalCliBridge('codex', 'hi')).rejects.toThrow('HTTP 500');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }));
    expect((await callLocalCliBridge('gemini', 'hi')).summary).toBe('No response.');

    const unpermitted = await askAiAssistant({ ...state, aiProviders: nonePermitted }, 'Overview', 'status', 'auto');
    expect(unpermitted.providerName).toBe('Uriel Offline Supervisor');

    const ok = await askAiAssistant({ ...state, aiProviders: withDefaults }, 'Overview', 'status', 'auto');
    expect(ok.summary.length).toBeGreaterThan(0);

    const enabledLlama = state.aiProviders.map((p) => (p.id === 'llamacpp' ? { ...p, permissionGranted: true } : p));
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('conn refused'));
    const caught = await askAiAssistant({ ...state, aiProviders: enabledLlama }, 'Overview', 'status', 'llamacpp');
    expect(caught.providerName).toContain('Offline Fallback');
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
