/** Providers that run on the user's own machine and need no key. Every other provider needs the user's own API key. */
export const LOCAL_NO_KEY_PROVIDERS = new Set(['ollama', 'llamacpp', 'lmstudio', 'unsloth']);
