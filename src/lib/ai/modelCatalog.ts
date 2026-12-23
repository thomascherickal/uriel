import type { AiProviderConfig } from '../../types';

const PUBLIC_MODELS_PROVIDERS = new Set(['openrouter', 'opencode', 'ollama', 'llamacpp', 'lmstudio', 'unsloth']);

export function parseModelsResponse(providerId: string, payload: unknown): string[] {
  if (!payload || typeof payload !== 'object') return [];
  const raw = payload as { data?: Array<{ id?: string }>; models?: Array<{ id?: string; name?: string }> };
  const list: string[] = [];

  if (Array.isArray(payload)) {
    for (const item of payload as Array<{ id?: string; name?: string }>) {
      const id = item?.id ?? item?.name;
      if (typeof id === 'string' && id.trim()) list.push(id.trim());
    }
  } else if (Array.isArray(raw.data)) {
    for (const item of raw.data) {
      if (typeof item?.id === 'string' && item.id.trim()) list.push(item.id.trim());
    }
  } else if (Array.isArray(raw.models)) {
    for (const item of raw.models) {
      const rawId = item?.name ?? item?.id;
      if (typeof rawId === 'string' && rawId.trim()) {
        list.push(providerId === 'gemini' ? rawId.replace(/^models\//, '').trim() : rawId.trim());
      }
    }
  }
  // OpenRouter lists hundreds of models and Thomas wants them all in the dropdown.
  return Array.from(new Set(list)).slice(0, providerId === 'openrouter' ? 1000 : 60);
}

export function mergeModelOptions(primary: string, live: string[], curated: string[] = []): string[] {
  return Array.from(new Set([primary, ...live, ...curated].filter((m) => Boolean(m && m.trim()))));
}

export async function fetchLatestModelsForProvider(
  provider: AiProviderConfig,
): Promise<{ models: string[]; source: 'live' | 'catalog' }> {
  const curated = provider.availableModels ?? [];
  const baseMerged = mergeModelOptions(provider.defaultModel, [], curated);
  const endpoint = provider.modelsEndpointUrl?.trim();
  const hasKey = Boolean(provider.apiKey.trim());

  if (!endpoint || (!hasKey && !PUBLIC_MODELS_PROVIDERS.has(provider.id))) {
    return { models: baseMerged, source: 'catalog' };
  }

  try {
    const url =
      provider.id === 'gemini' && hasKey
        ? `${endpoint}?key=${encodeURIComponent(provider.apiKey.trim())}`
        : endpoint;
    const headers: Record<string, string> = {};
    if (provider.id === 'claude' && hasKey) {
      headers['x-api-key'] = provider.apiKey.trim();
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
    } else if (provider.id !== 'gemini' && hasKey) {
      headers.authorization = `Bearer ${provider.apiKey.trim()}`;
    }

    const res = await fetch(url, { method: 'GET', headers });
    if (!res.ok) return { models: baseMerged, source: 'catalog' };
    const parsed = parseModelsResponse(provider.id, await res.json());
    if (parsed.length === 0) return { models: baseMerged, source: 'catalog' };
    return { models: mergeModelOptions(provider.defaultModel, parsed, curated), source: 'live' };
  } catch {
    return { models: baseMerged, source: 'catalog' };
  }
}

export async function autoPopulateAllProviderModels(
  providers: AiProviderConfig[],
): Promise<AiProviderConfig[]> {
  return Promise.all(
    providers.map(async (provider) => {
      const { models } = await fetchLatestModelsForProvider(provider);
      return { ...provider, availableModels: models };
    }),
  );
}
