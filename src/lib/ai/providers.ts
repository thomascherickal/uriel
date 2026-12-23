import type { AiProviderConfig } from '../../types';

export interface SupervisorBriefingResult {
  providerName: string;
  mode: 'live-api' | 'local-engine';
  generatedAt: string;
  summary: string;
}

export async function callClaudeProvider(provider: AiProviderConfig, prompt: string): Promise<SupervisorBriefingResult> {
  const res = await fetch(provider.endpointUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': provider.apiKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({ model: provider.defaultModel, max_tokens: 900, system: provider.customSystemDirective, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Claude API returned HTTP ${res.status}`);
  const data = (await res.json()) as { content?: Array<{ text?: string }> };
  return {
    providerName: `Claude (${provider.defaultModel})`,
    mode: 'live-api',
    generatedAt: new Date().toISOString(),
    summary: data.content?.map((c) => c.text ?? '').join('\n') || 'No response text.',
  };
}

export async function callGeminiProvider(provider: AiProviderConfig, prompt: string): Promise<SupervisorBriefingResult> {
  const url = `${provider.endpointUrl}/${encodeURIComponent(provider.defaultModel)}:generateContent?key=${encodeURIComponent(provider.apiKey.trim())}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: provider.customSystemDirective }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`Gemini API returned HTTP ${res.status}`);
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return {
    providerName: `Gemini (${provider.defaultModel})`,
    mode: 'live-api',
    generatedAt: new Date().toISOString(),
    summary: data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('\n') || 'No response text.',
  };
}

export async function callOllamaProvider(provider: AiProviderConfig, prompt: string): Promise<SupervisorBriefingResult> {
  const res = await fetch(provider.endpointUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: provider.defaultModel, stream: false, messages: [{ role: 'system', content: provider.customSystemDirective }, { role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Ollama endpoint returned HTTP ${res.status}`);
  const data = (await res.json()) as { message?: { content?: string } };
  return {
    providerName: `Ollama (${provider.defaultModel})`,
    mode: 'live-api',
    generatedAt: new Date().toISOString(),
    summary: data.message?.content || 'No response text.',
  };
}

export async function callOpenAiCompatibleProvider(provider: AiProviderConfig, prompt: string): Promise<SupervisorBriefingResult> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (provider.apiKey.trim()) headers.authorization = `Bearer ${provider.apiKey.trim()}`;
  if (provider.id === 'openrouter') { headers['X-Title'] = 'Uriel'; headers['HTTP-Referer'] = 'https://github.com/thomascherickal/uriel-my-digital-assistant'; }
  const res = await fetch(provider.endpointUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model: provider.defaultModel, messages: [{ role: 'system', content: provider.customSystemDirective }, { role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`${provider.name} API returned HTTP ${res.status}`);
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return {
    providerName: `${provider.name} (${provider.defaultModel})`,
    mode: 'live-api',
    generatedAt: new Date().toISOString(),
    summary: data.choices?.[0]?.message?.content || 'No response text.',
  };
}
