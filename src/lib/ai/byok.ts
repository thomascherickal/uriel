import type { AiProviderConfig } from '../../types';

/** Providers that run on the user's own machine and need no key. Every other provider needs the user's own API key. */
export const LOCAL_NO_KEY_PROVIDERS = new Set(['ollama', 'llamacpp', 'lmstudio', 'unsloth']);

/** Connected means the user typed their own API key, or switched a local server on. Subscription logins are never used. */
export const isConnected = (p: AiProviderConfig): boolean => p.permissionGranted || p.apiKey.trim() !== '';
