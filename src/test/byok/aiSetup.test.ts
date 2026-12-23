import { describe, expect, it } from 'vitest';
import { applyAiSetup, initialAiSetup, isLocalAi } from '../../services/aiSetup';
import { isConnected } from '../../lib/ai/byok';
import { createThomasDefaultState } from '../../data/presets';

const providers = createThomasDefaultState().aiProviders;
const find = (list: typeof providers, id: string) => list.find((p) => p.id === id)!;

describe('AI setup by API key', () => {
  it('starts empty: no AI is connected until a key or endpoint is typed', () => {
    const setup = initialAiSetup(providers);
    expect(Object.values(setup).every((v) => v === '')).toBe(true);
    expect(applyAiSetup(providers, setup).some(isConnected)).toBe(false);
  });

  it('typing a key connects that cloud AI at once and makes the first one the default', () => {
    const out = applyAiSetup(providers, { chatgpt: ' sk-a ', claude: 'sk-b' });
    expect(find(out, 'chatgpt')).toMatchObject({ apiKey: 'sk-a', permissionGranted: true, isDefault: false });
    expect(find(out, 'claude')).toMatchObject({ apiKey: 'sk-b', permissionGranted: true, isDefault: true });
    expect(out.filter((p) => p.isDefault)).toHaveLength(1);
    expect(find(out, 'gemini')).toMatchObject({ apiKey: '', permissionGranted: false, isDefault: false });
  });

  it('keeps an existing default when it still has a key', () => {
    const marked = providers.map((p) => (p.id === 'chatgpt' ? { ...p, isDefault: true } : p));
    expect(find(applyAiSetup(marked, { claude: 'k', chatgpt: 'k2' }), 'chatgpt').isDefault).toBe(true);
  });

  it('a local model connects through its endpoint and never stores a key', () => {
    const out = applyAiSetup(providers, { ollama: 'http://localhost:9999/api/chat' });
    expect(find(out, 'ollama')).toMatchObject({ endpointUrl: 'http://localhost:9999/api/chat', apiKey: '', permissionGranted: true });
    expect(find(out, 'llamacpp').endpointUrl).toBe(find(providers, 'llamacpp').endpointUrl);
    expect(isLocalAi('ollama')).toBe(true);
    expect(isLocalAi('claude')).toBe(false);
  });

  it('reads back saved keys and connected local endpoints', () => {
    const saved = applyAiSetup(providers, { claude: 'sk-k', lmstudio: 'http://x:1/v1/chat/completions' });
    const back = initialAiSetup(saved);
    expect(back).toMatchObject({ claude: 'sk-k', lmstudio: 'http://x:1/v1/chat/completions', ollama: '' });
  });
});
