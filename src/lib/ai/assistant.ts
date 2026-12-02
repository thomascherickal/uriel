import type { AiProviderConfig, AiProviderId, SupervisorState } from '../../types';
import { runSupervisorBriefing } from '../aiClient';
import { buildContextPrompt, buildOfflineBriefing } from './prompt';

export type AssistantTarget = 'auto' | 'cli:claude' | 'cli:gemini' | 'cli:codex' | AiProviderId;

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  providerName?: string;
  timestamp: string;
}

export function pickAssistantProvider(providers: AiProviderConfig[], target: AssistantTarget): AiProviderConfig | null {
  if (target !== 'auto' && !target.startsWith('cli:')) {
    return providers.find((p) => p.id === target) ?? null;
  }
  return providers.find((p) => p.permissionGranted && p.isDefault)
    ?? providers.find((p) => p.permissionGranted)
    ?? providers[0]
    ?? null;
}

export async function callLocalCliBridge(cli: 'claude' | 'gemini' | 'codex', prompt: string): Promise<{ providerName: string; summary: string }> {
  const res = await fetch('/api/ai-cli', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cli, prompt }),
  });
  const data = (await res.json()) as { providerName?: string; summary?: string; error?: string };
  if (!res.ok) throw new Error(data.error || `CLI bridge returned HTTP ${res.status}`);
  return { providerName: data.providerName || `${cli} CLI`, summary: data.summary || 'No response.' };
}

export async function askAiAssistant(
  state: SupervisorState,
  activeLabel: string,
  question: string,
  target: AssistantTarget = 'auto'
): Promise<{ providerName: string; summary: string }> {
  const contextualQuestion = `[Active View: ${activeLabel}] ${question.trim()}`;
  if (target.startsWith('cli:')) {
    const cli = target.slice(4) as 'claude' | 'gemini' | 'codex';
    try {
      return await callLocalCliBridge(cli, buildContextPrompt(state, contextualQuestion));
    } catch {
      return {
        providerName: `${cli} CLI (Offline Fallback)`,
        summary: buildOfflineBriefing(state, contextualQuestion),
      };
    }
  }
  const provider = pickAssistantProvider(state.aiProviders, target);
  if (!provider || !provider.permissionGranted) {
    return {
      providerName: 'Uriel Offline Supervisor',
      summary: buildOfflineBriefing(state, contextualQuestion),
    };
  }
  try {
    const res = await runSupervisorBriefing(provider, state, contextualQuestion);
    return { providerName: res.providerName, summary: res.summary };
  } catch {
    return {
      providerName: `${provider.name} (Offline Fallback)`,
      summary: buildOfflineBriefing(state, contextualQuestion),
    };
  }
}
