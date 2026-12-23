import type { AiProviderConfig, AiProviderId, SupervisorState } from '../../types';
import { runSupervisorBriefing } from '../aiClient';
import { buildContextPrompt, buildOfflineBriefing } from './prompt';
import { isConnected } from './byok';
import { askChromeAi } from './chromeAi';
import type { AssistantMessage } from '../../types/chat';

/** Engines the assistant can use. There is no subscription or logged-in CLI engine: only API keys the user brings, local servers, or on-device AI. */
export type AssistantTarget = 'auto' | 'chrome' | AiProviderId | `openrouter:${string}`;

export type { AssistantMessage };

const OR_PREFIX = 'openrouter:';

/** The engine "Auto" follows: whichever provider is on and chosen in Settings, with the model picked there. */
export function pickAssistantProvider(providers: AiProviderConfig[], target: AssistantTarget): AiProviderConfig | null {
  if (target.startsWith(OR_PREFIX)) {
    const router = providers.find((p) => p.id === 'openrouter');
    return router ? { ...router, defaultModel: target.slice(OR_PREFIX.length) } : null;
  }
  if (target !== 'auto') return providers.find((p) => p.id === target) ?? null;
  return providers.find((p) => isConnected(p) && p.isDefault)
    ?? providers.find(isConnected)
    ?? providers[0]
    ?? null;
}

export async function askAiAssistant(
  state: SupervisorState,
  activeLabel: string,
  question: string,
  target: AssistantTarget = 'auto',
  history: AssistantMessage[] = []
): Promise<{ providerName: string; summary: string }> {
  const contextualQuestion = `[Active View: ${activeLabel}] ${question.trim()}`;
  if (target === 'chrome') {
    try {
      const summary = await askChromeAi('You are a concise personal assistant.', buildContextPrompt(state, contextualQuestion, history));
      return { providerName: 'Chrome built-in AI', summary };
    } catch {
      return { providerName: 'Chrome built-in AI (Offline Fallback)', summary: buildOfflineBriefing(state, contextualQuestion) };
    }
  }
  const provider = pickAssistantProvider(state.aiProviders, target);
  if (!provider || !isConnected(provider)) {
    return {
      providerName: 'Uriel Offline Supervisor',
      summary: buildOfflineBriefing(state, contextualQuestion),
    };
  }
  try {
    const res = await runSupervisorBriefing(provider, state, contextualQuestion, history);
    return { providerName: res.providerName, summary: res.summary };
  } catch (error) {
    const why = error instanceof Error ? error.message : 'unknown error';
    return {
      providerName: `${provider.name} (Offline Fallback)`,
      summary: `${provider.name} did not answer (${why}). Check its API key, model and endpoint in Settings. Offline answer:\n\n${buildOfflineBriefing(state, contextualQuestion)}`,
    };
  }
}
