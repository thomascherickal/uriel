import { describe, expect, it, vi } from 'vitest';
import { askAiAssistant, callLocalCliBridge, pickAssistantProvider } from '../lib/ai/assistant';
import { createThomasDefaultState } from '../data/presets';
import { routeVoiceTranscript } from '../services/voice/voiceRouter';
import { isSpeechRecognitionSupported, startSpeechCapture, type SpeechWindowLike } from '../services/voice/speechRecognition';

describe('Local AI providers (llama.cpp, LM Studio, Unsloth Studio) & AI Assistant', () => {
  it('includes llama.cpp, LM Studio, and Unsloth Studio in default providers', () => {
    const state = createThomasDefaultState();
    const ids = state.aiProviders.map((p) => p.id);
    expect(ids).toContain('llamacpp');
    expect(ids).toContain('lmstudio');
    expect(ids).toContain('unsloth');
    expect(pickAssistantProvider(state.aiProviders, 'llamacpp')?.endpointUrl).toContain('8080');
    expect(pickAssistantProvider(state.aiProviders, 'lmstudio')?.endpointUrl).toContain('1234');
    expect(pickAssistantProvider(state.aiProviders, 'unsloth')?.endpointUrl).toContain('8888');
  });

  it('routes CLI bridge calls and falls back gracefully on error', async () => {
    const state = createThomasDefaultState();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ providerName: 'claude CLI (Local)', summary: 'All on track.' }), { status: 200 }),
    );
    const cliRes = await callLocalCliBridge('claude', 'status');
    expect(cliRes.summary).toBe('All on track.');

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('offline'));
    const fallback = await askAiAssistant(state, 'Overview', 'What is slipping?', 'cli:gemini');
    expect(fallback.providerName).toContain('Offline Fallback');
  });
});

describe('Voice Dictation & Voice Command Router', () => {
  it('auto-executes safe navigation, confirms mutations, and routes questions to AI Assistant', () => {
    expect(routeVoiceTranscript('go mcp').kind).toBe('execute');
    expect(routeVoiceTranscript('+150 skips').kind).toBe('confirm');
    expect(routeVoiceTranscript('ask ai what is due this week').kind).toBe('ask-ai');
    expect(routeVoiceTranscript('how am I doing on my book').kind).toBe('ask-ai');
  });

  it('handles Web Speech API support and capture lifecycle', () => {
    expect(isSpeechRecognitionSupported({})).toBe(false);
    const onError = vi.fn();
    expect(startSpeechCapture({ onTranscript: vi.fn(), onError, win: {} })).toBeNull();
    expect(onError).toHaveBeenCalled();

    const holder: { instance?: { onresult: ((e: unknown) => void) | null; onend: (() => void) | null; stop: ReturnType<typeof vi.fn> } } = {};
    class FakeSpeech {
      lang = ''; interimResults = false; continuous = false;
      onresult = null; onerror = null; onend = null;
      stop = vi.fn();
      start() { holder.instance = this as unknown as NonNullable<typeof holder.instance>; }
    }
    const win: SpeechWindowLike = { webkitSpeechRecognition: FakeSpeech as unknown as SpeechWindowLike['webkitSpeechRecognition'] };
    expect(isSpeechRecognitionSupported(win)).toBe(true);
    const onTranscript = vi.fn();
    const onEnd = vi.fn();
    const handle = startSpeechCapture({ onTranscript, onEnd, win });
    holder.instance?.onresult?.({ results: [{ 0: { transcript: 'go mcp' } }] });
    expect(onTranscript).toHaveBeenCalledWith('go mcp');
    handle?.stop();
    holder.instance?.onend?.();
    expect(onEnd).toHaveBeenCalled();
  });
});
