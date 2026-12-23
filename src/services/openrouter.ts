import type { AiProviderConfig } from '../types';
import { parseModelsResponse } from '../lib/ai/modelCatalog';

const BASE = 'https://openrouter.ai/api/v1';
export type KeyCheck = 'valid' | 'invalid' | 'unreachable';

export const getOpenRouter = (providers: AiProviderConfig[]): AiProviderConfig | undefined => providers.find((p) => p.id === 'openrouter');

/** Saves the key. A real key turns OpenRouter on as the assistant's engine; clearing it turns it off. */
export function connectOpenRouter(providers: AiProviderConfig[], key: string): AiProviderConfig[] {
  const on = key.trim().length > 0;
  return providers.map((p) => {
    if (p.id === 'openrouter') return { ...p, apiKey: key.trim(), permissionGranted: on, isDefault: on };
    return on ? { ...p, isDefault: false } : p;
  });
}

export function setOpenRouterModels(providers: AiProviderConfig[], models: string[], pick?: string): AiProviderConfig[] {
  return providers.map((p) => (p.id === 'openrouter' ? { ...p, availableModels: models, defaultModel: pick ?? p.defaultModel } : p));
}

/** Every model OpenRouter offers right now; an empty list means it could not be reached. */
export async function fetchOpenRouterModels(): Promise<string[]> {
  try {
    const res = await fetch(`${BASE}/models`);
    return res.ok ? parseModelsResponse('openrouter', await res.json()) : [];
  } catch {
    return [];
  }
}

export async function testOpenRouterKey(key: string): Promise<KeyCheck> {
  try {
    const res = await fetch(`${BASE}/auth/key`, { headers: { authorization: `Bearer ${key.trim()}` } });
    return res.ok ? 'valid' : 'invalid';
  } catch {
    return 'unreachable';
  }
}
