import React from 'react';
import type { AiProviderConfig } from '../../types';
import type { AssistantTarget } from '../../lib/ai/assistant';
import { hasChromeAi } from '../../lib/ai/chromeAi';

interface AssistantEnginePickerProps {
  target: AssistantTarget;
  providers: AiProviderConfig[];
  onChange: (target: AssistantTarget) => void;
}

export const AssistantEnginePicker: React.FC<AssistantEnginePickerProps> = ({ target, providers, onChange }) => (
  <select className="input" aria-label="Select AI Assistant engine" value={target} onChange={(e) => onChange(e.target.value as AssistantTarget)} style={{ flex: 1, minWidth: 160 }}>
    <option value="auto">Auto (Active AI Hub)</option>
    {hasChromeAi() && <option value="chrome">Chrome built-in AI (on this device)</option>}
    <option value="cli:claude">Local CLI: Claude</option>
    <option value="cli:gemini">Local CLI: Gemini</option>
    <option value="cli:codex">Local CLI: Codex</option>
    {providers.map((p) => (
      <option key={p.id} value={p.id}>{p.name} ({p.defaultModel})</option>
    ))}
  </select>
);
