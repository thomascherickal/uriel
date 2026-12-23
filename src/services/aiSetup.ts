import type { AiProviderConfig } from '../types';
import { LOCAL_NO_KEY_PROVIDERS } from '../lib/ai/byok';

/** What the user typed per AI: an API key for cloud AIs, an endpoint address for local models. */
export type AiSetup = Record<string, string>;

export const isLocalAi = (id: string): boolean => LOCAL_NO_KEY_PROVIDERS.has(id);

export const initialAiSetup = (providers: AiProviderConfig[]): AiSetup =>
  Object.fromEntries(providers.map((p) => [p.id, isLocalAi(p.id) ? (p.permissionGranted ? p.endpointUrl : '') : p.apiKey]));

/** Typing a key (or a local endpoint) connects that AI at once. The first connected AI becomes the default. */
export function applyAiSetup(providers: AiProviderConfig[], setup: AiSetup): AiProviderConfig[] {
  const typed = (p: AiProviderConfig) => (setup[p.id] ?? '').trim();
  const lead = providers.find((p) => typed(p) && p.isDefault) ?? providers.find((p) => typed(p));
  return providers.map((p) => {
    const value = typed(p);
    const local = isLocalAi(p.id);
    return {
      ...p,
      apiKey: local ? p.apiKey : value,
      endpointUrl: local && value ? value : p.endpointUrl,
      permissionGranted: value !== '',
      isDefault: p === lead,
    };
  });
}
