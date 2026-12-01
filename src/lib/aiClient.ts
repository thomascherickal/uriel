import type { AiProviderConfig, SupervisorState } from '../types';
import { buildContextPrompt, buildOfflineBriefing } from './ai/prompt';
import {
  callClaudeProvider,
  callGeminiProvider,
  callOllamaProvider,
  callOpenAiCompatibleProvider,
  type SupervisorBriefingResult,
} from './ai/providers';

export type { SupervisorBriefingResult };
export {
  autoPopulateAllProviderModels,
  fetchLatestModelsForProvider,
  mergeModelOptions,
  parseModelsResponse,
} from './ai/modelCatalog';

export async function runSupervisorBriefing(
  provider: AiProviderConfig,
  state: SupervisorState,
  userPrompt: string
): Promise<SupervisorBriefingResult> {
  if (!provider.permissionGranted) {
    throw new Error(
      `Permission not granted for ${provider.name}. Enable permission consent in AI Hub first.`
    );
  }
  const prompt = buildContextPrompt(state, userPrompt);
  if (!provider.apiKey.trim() && provider.id !== 'ollama') {
    return {
      providerName: `${provider.name} (Offline Supervisor Engine)`,
      mode: 'local-engine',
      generatedAt: new Date().toISOString(),
      summary: buildOfflineBriefing(state, userPrompt),
    };
  }
  if (provider.id === 'claude') return callClaudeProvider(provider, prompt);
  if (provider.id === 'gemini') return callGeminiProvider(provider, prompt);
  if (provider.id === 'ollama') return callOllamaProvider(provider, prompt);
  return callOpenAiCompatibleProvider(provider, prompt);
}
