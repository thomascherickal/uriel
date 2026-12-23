import React from 'react';
import { Wrench } from 'lucide-react';
import type { AiProviderConfig, McpConnector, UserProfile } from '../../types';
import type { AiSetup } from '../../services/aiSetup';
import { AiKeyFields } from './AiKeyFields';

interface PhaseMcpAndAiProps {
  step: 4 | 5;
  connectors: McpConnector[];
  mcpIds: string[];
  onToggleMcp: (id: string) => void;
  aiProviders: AiProviderConfig[];
  aiSetup: AiSetup;
  profile: UserProfile;
  onChangeAi: (id: string, value: string) => void;
  onChangePersona: (p: UserProfile['coachingPersona']) => void;
}

export const PhaseMcpAndAi: React.FC<PhaseMcpAndAiProps> = ({
  step, connectors, mcpIds, onToggleMcp, aiProviders, aiSetup, profile,
  onChangeAi, onChangePersona,
}) => {
  if (step === 4) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>Select permitted Antigravity MCP tools ({connectors.length} available)</span>
          <span className="pill pill-emerald font-mono">{mcpIds.length} Permitted</span>
        </div>
        <div className="grid-4" style={{ maxHeight: 310, overflowY: 'auto' }}>
          {connectors.map((t) => {
            const active = mcpIds.includes(t.id);
            return (
              <button key={t.id} type="button" onClick={() => onToggleMcp(t.id)} style={{ textAlign: 'left', padding: 10, borderRadius: 10, cursor: 'pointer', background: active ? 'var(--accent-emerald-soft)' : 'var(--bg-canvas)', border: active ? '1px solid var(--accent-emerald)' : '1px solid var(--border-hairline)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong style={{ fontSize: '0.82rem' }}>{t.name}</strong><Wrench size={12} /></div>
                <div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{t.category}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="grid-2">
        <div className="field">
          <label>Coaching Persona</label>
          <select className="select" value={profile.coachingPersona} onChange={(e) => onChangePersona(e.target.value as UserProfile['coachingPersona'])}>
            <option value="conductor">Conductor — Rhythmic, protects creative &amp; physical blocks</option>
            <option value="commander">Commander — Zero-excuse deadline execution</option>
            <option value="strategist">Strategist — High-leverage prioritization</option>
            <option value="calm-coach">Calm Coach — Sustainable clarity</option>
          </select>
        </div>
      </div>
      <AiKeyFields providers={aiProviders} setup={aiSetup} onChange={onChangeAi} />
    </div>
  );
};
