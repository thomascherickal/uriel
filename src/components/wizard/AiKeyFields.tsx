import React from 'react';
import { Cpu, KeyRound, Server } from 'lucide-react';
import type { AiProviderConfig } from '../../types';
import { isLocalAi, type AiSetup } from '../../services/aiSetup';

interface AiKeyFieldsProps {
  providers: AiProviderConfig[];
  setup: AiSetup;
  onChange: (id: string, value: string) => void;
}

/** One API key box per cloud AI, one endpoint box per local model. Typing connects it. */
export const AiKeyFields: React.FC<AiKeyFieldsProps> = ({ providers, setup, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div role="note" className="pill pill-brass" style={{ whiteSpace: 'normal', alignItems: 'flex-start' }}>
      Uriel connects to an AI only with an API key you create yourself at that provider, never with a Claude, ChatGPT or Gemini subscription login (using a subscription outside its own app can get your account banned). Leave a box empty to skip that AI.
    </div>
    <div className="grid-3">
      {providers.map((p) => {
        const local = isLocalAi(p.id);
        return (
          <div key={p.id} className="field" style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
            <label htmlFor={`ai-${p.id}`} style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
              {local ? <Server size={13} /> : <Cpu size={13} />} {p.name}
            </label>
            <span style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{p.defaultModel}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {!local && <KeyRound size={12} />}
              <input id={`ai-${p.id}`} className="input font-mono" type={local ? 'text' : 'password'} value={setup[p.id] ?? ''} onChange={(e) => onChange(p.id, e.target.value)} placeholder={local ? p.endpointUrl : 'API key'} aria-label={local ? `${p.name} endpoint` : `${p.name} API key`} />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
