import React from 'react';
import { CheckCircle2, Cpu, Wrench } from 'lucide-react';
import type { AiProviderConfig, AiProviderId, McpConnector, UserProfile } from '../../types';

interface PhaseMcpAndAiProps {
  step: 4 | 5;
  connectors: McpConnector[];
  mcpIds: string[];
  onToggleMcp: (id: string) => void;
  aiProviders: AiProviderConfig[];
  defaultAiIds: AiProviderId[];
  aiPermissions: Record<string, boolean>;
  profile: UserProfile;
  onToggleDefaultAi: (id: AiProviderId) => void;
  onToggleAiPerm: (id: string, val: boolean) => void;
  onChangePersona: (p: UserProfile['coachingPersona']) => void;
}

export const PhaseMcpAndAi: React.FC<PhaseMcpAndAiProps> = ({
  step, connectors, mcpIds, onToggleMcp, aiProviders, defaultAiIds, aiPermissions, profile,
  onToggleDefaultAi, onToggleAiPerm, onChangePersona,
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
          <label>Default AI Engines (Claude &amp; Gemini Pre-Selected)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {aiProviders.map((p) => {
              const active = defaultAiIds.includes(p.id);
              return (
                <button key={p.id} type="button" className={`btn btn-sm ${active ? 'btn-primary' : ''}`} onClick={() => onToggleDefaultAi(p.id)}>
                  {active && <CheckCircle2 size={13} />} {p.name}
                </button>
              );
            })}
          </div>
        </div>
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
      <div className="grid-3">
        {aiProviders.map((ai) => (
          <label key={ai.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, background: aiPermissions[ai.id] ? 'var(--accent-cobalt-soft)' : 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', cursor: 'pointer' }}>
            <input type="checkbox" checked={Boolean(aiPermissions[ai.id])} onChange={(e) => onToggleAiPerm(ai.id, e.target.checked)} />
            <div><div style={{ fontWeight: 700, fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: 5 }}><Cpu size={13} /> {ai.name}</div><div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{ai.defaultModel}</div></div>
          </label>
        ))}
      </div>
    </div>
  );
};
