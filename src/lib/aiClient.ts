import type { AiProviderConfig, SupervisorState } from '../types';
import type { AssistantMessage } from '../types/chat';
import { isConnected, LOCAL_NO_KEY_PROVIDERS } from './ai/byok';
import { buildContextPrompt } from './ai/prompt';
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
  userPrompt: string,
  history: AssistantMessage[] = []
): Promise<SupervisorBriefingResult> {
  if (!isConnected(provider)) {
    throw new Error(
      `${provider.name} is not connected. Add its API key in AI Hub first.`
    );
  }
  const prompt = buildContextPrompt(state, userPrompt, history);
  if (!provider.apiKey.trim() && !LOCAL_NO_KEY_PROVIDERS.has(provider.id)) {
    throw new Error(`${provider.name} has no API key. Add your own key in Settings or AI Hub.`);
  }
  if (provider.id === 'claude') return callClaudeProvider(provider, prompt);
  if (provider.id === 'gemini') return callGeminiProvider(provider, prompt);
  if (provider.id === 'ollama') return callOllamaProvider(provider, prompt);
  return callOpenAiCompatibleProvider(provider, prompt);
}
