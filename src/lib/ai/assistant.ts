import type { AiProviderConfig, AiProviderId, SupervisorState } from '../../types';
import { runSupervisorBriefing } from '../aiClient';
import { buildContextPrompt } from './prompt';
import { isConnected } from './byok';
import { explainFailure, statusOf } from './failure';
import { askChromeAi } from './chromeAi';
import type { AssistantMessage } from '../../types/chat';

/** Engines the assistant can use. There is no subscription or logged-in CLI engine: only API keys the user brings, local servers, or on-device AI. */
export type AssistantTarget = 'auto' | 'chrome' | AiProviderId | `openrouter:${string}`;

export type { AssistantMessage };

const OR_PREFIX = 'openrouter:';

/** One automatic retry after a rate limit (HTTP 429); after that the user retries with a model they pick. */
export const RETRY_WAITS_MS = [2000];
const sleep = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

export interface AssistantReply { providerName: string; summary: string; rateLimited?: boolean; error?: boolean }

/** Shown when no AI is connected. Uriel never invents an answer in place of a real AI reply. */
export const NO_AI_CONNECTED = 'No AI is connected, so there is no answer. Add your own API key in Settings (or a local model endpoint) and ask again.';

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
  history: AssistantMessage[] = [],
  wait: (ms: number) => Promise<void> = sleep
): Promise<AssistantReply> {
  const contextualQuestion = `[Active View: ${activeLabel}] ${question.trim()}`;
  if (target === 'chrome') {
    try {
      const summary = await askChromeAi('You are a concise personal assistant.', buildContextPrompt(state, contextualQuestion, history));
      return { providerName: 'Chrome built-in AI', summary };
    } catch (error) {
      return { providerName: 'Chrome built-in AI · error', summary: explainFailure('Chrome built-in AI', error), error: true };
    }
  }
  const provider = pickAssistantProvider(state.aiProviders, target);
  if (!provider || !isConnected(provider)) {
    return { providerName: 'Uriel', summary: NO_AI_CONNECTED, error: true };
  }
  const attempt = async (left: number): Promise<AssistantReply> => {
    try {
      const res = await runSupervisorBriefing(provider, state, contextualQuestion, history);
      return { providerName: res.providerName, summary: res.summary };
    } catch (error) {
      const limited = statusOf(error) === 429;
      if (limited && left > 0) {
        await wait(RETRY_WAITS_MS[RETRY_WAITS_MS.length - left]);
        return attempt(left - 1);
      }
      return {
        providerName: `${provider.name} · error`,
        summary: explainFailure(provider.name, error),
        error: true,
        ...(limited ? { rateLimited: true } : {}),
      };
    }
  };
  return attempt(RETRY_WAITS_MS.length);
}
