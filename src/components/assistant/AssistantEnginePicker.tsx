import React from 'react';
import type { AiProviderConfig } from '../../types';
import { pickAssistantProvider, type AssistantTarget } from '../../lib/ai/assistant';
import { isConnected, LOCAL_NO_KEY_PROVIDERS } from '../../lib/ai/byok';
import { hasChromeAi } from '../../lib/ai/chromeAi';

interface AssistantEnginePickerProps {
  target: AssistantTarget;
  providers: AiProviderConfig[];
  onChange: (target: AssistantTarget) => void;
  label?: string;
}

const usable = (p: AiProviderConfig) => p.id !== 'openrouter' && (p.apiKey.trim() !== '' || LOCAL_NO_KEY_PROVIDERS.has(p.id));

/** Engines: Auto (follows Settings), every OpenRouter model for the user's own key, and other bring-your-own-key or local providers. */
export const AssistantEnginePicker: React.FC<AssistantEnginePickerProps> = ({ target, providers, onChange, label = 'Select AI Assistant engine' }) => {
  const live = pickAssistantProvider(providers, 'auto');
  const auto = live && isConnected(live) ? `${live.name} · ${live.defaultModel}` : 'no AI connected (add a key in Settings)';
  const router = providers.find((p) => p.id === 'openrouter');
  const models = router?.apiKey.trim() ? [...new Set([router.defaultModel, ...(router.availableModels ?? [])])] : [];
  return (
    <select className="input" aria-label={label} value={target} onChange={(e) => onChange(e.target.value as AssistantTarget)} style={{ flex: 1, minWidth: 160 }}>
      <option value="auto">Auto: {auto}</option>
      {hasChromeAi() && <option value="chrome">Chrome built-in AI (on this device)</option>}
      <optgroup label="OpenRouter models (your own key)">
        {models.length === 0 && <option disabled value="none">Models appear here once you save a key in Settings</option>}
        {models.map((m) => <option key={m} value={`openrouter:${m}`}>{m}</option>)}
      </optgroup>
      <optgroup label="Other providers (your own key or local)">
        {providers.filter(usable).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.defaultModel})</option>)}
      </optgroup>
    </select>
  );
};
