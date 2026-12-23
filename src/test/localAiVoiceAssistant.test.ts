import { describe, expect, it, vi } from 'vitest';
import { askAiAssistant, pickAssistantProvider } from '../lib/ai/assistant';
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

  it('has no CLI engine: a cli target gets the offline helper and never touches the network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const reply = await askAiAssistant(createThomasDefaultState(), 'Overview', 'What is slipping?', 'cli:gemini' as never);
    expect(reply.providerName).toBe('Uriel Offline Supervisor');
    expect(fetchSpy).not.toHaveBeenCalled();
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
