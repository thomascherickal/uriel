import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import type { AiProviderConfig, AiProviderId, SupervisorState } from '../types';
import {
  autoPopulateAllProviderModels, fetchLatestModelsForProvider,
  runSupervisorBriefing, type SupervisorBriefingResult,
} from '../lib/aiClient';
import { toggleDefaultAiProvider } from '../services/supervisorState';
import { AiConfigPane } from './ai/AiConfigPane';

interface AiHubProps {
  state: SupervisorState;
  onChangeProviders: (next: AiProviderConfig[]) => void;
}

const QUICK_PROMPTS = [
  'Give me my top 3 non-negotiable milestones today and protect 4:00 PM workout + 2h violin.',
  'Audit my 30-day Book Editing & Marketing plan for Dec 31.',
  'Review Sentinel-RAG Python milestones for Dec 15 and flag highest risk.',
  'Build a weekly plan to advance my Rust Systems Developer remote US portfolio.',
];

export const AiHub: React.FC<AiHubProps> = ({ state, onChangeProviders }) => {
  const defaultProviders = state.aiProviders.filter((p) => p.isDefault);
  const [activeId, setActiveId] = useState<AiProviderId>((defaultProviders[0] ?? state.aiProviders[0]).id);
  const [prompt, setPrompt] = useState(QUICK_PROMPTS[0]);
  const [busy, setBusy] = useState(false);
  const [refreshingModels, setRefreshingModels] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SupervisorBriefingResult | null>(null);
  const populatedOnLoadRef = useRef(false);
  const selected = state.aiProviders.find((p) => p.id === activeId) ?? state.aiProviders[0];

  useEffect(() => {
    if (populatedOnLoadRef.current) return;
    populatedOnLoadRef.current = true;
    let cancelled = false;
    void autoPopulateAllProviderModels(state.aiProviders).then((updated) => {
      if (!cancelled) onChangeProviders(updated);
    });
    return () => { cancelled = true; };
  }, [state.aiProviders, onChangeProviders]);

  const patchProvider = (id: AiProviderId, patch: Partial<AiProviderConfig>) =>
    onChangeProviders(state.aiProviders.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const handleRefreshSelectedModels = async () => {
    setRefreshingModels(true);
    try {
      const { models } = await fetchLatestModelsForProvider(selected);
      patchProvider(selected.id, { availableModels: models });
    } finally { setRefreshingModels(false); }
  };

  const handleRun = async (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q) return;
    setError(null); setBusy(true);
    try {
      const out = await runSupervisorBriefing(selected, state, q);
      setResult(out);
      patchProvider(selected.id, { lastTestedAt: out.generatedAt });
    } catch (err) { setError(err instanceof Error ? err.message : 'AI request failed.'); } finally { setBusy(false); }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">Multi-AI Customization · {state.aiProviders.length} Providers · Auto-Populated Latest Models</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>AI Supervisor Engine</h2>
        </div>
        <span className="pill pill-brass">Defaults: {defaultProviders.map((p) => p.name).join(' + ') || 'Claude + Gemini'}</span>
      </div>
      <div className="grid-4">
        {state.aiProviders.map((ai) => (
          <button key={ai.id} type="button" onClick={() => setActiveId(ai.id)} style={{ textAlign: 'left', padding: 11, borderRadius: 11, cursor: 'pointer', background: ai.id === activeId ? 'var(--accent-brass-soft)' : 'var(--bg-canvas)', border: ai.id === activeId ? '1px solid var(--accent-brass)' : '1px solid var(--border-hairline)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 5 }}><Bot size={14} /> {ai.name}</strong>{ai.isDefault && <span className="pill pill-brass">DEFAULT</span>}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', marginTop: 3 }}>{ai.vendor} · <span className="font-mono">{ai.defaultModel}</span></div>
          </button>
        ))}
      </div>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <AiConfigPane selected={selected} canDisableDefault={defaultProviders.length > 1} refreshingModels={refreshingModels} onRefreshModels={() => void handleRefreshSelectedModels()} onToggleDefault={() => onChangeProviders(toggleDefaultAiProvider(state.aiProviders, selected.id))} onPatch={(patch) => patchProvider(selected.id, patch)} />
        <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 7 }}><Sparkles size={16} style={{ color: 'var(--accent-brass)' }} /> Live Supervisor Briefing</h3><span className="pill pill-cobalt">{selected.name}</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{QUICK_PROMPTS.map((qp, idx) => <button key={qp} type="button" className="btn btn-sm" onClick={() => { setPrompt(qp); void handleRun(qp); }}>Preset #{idx + 1}</button>)}</div>
          <textarea className="textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void handleRun()}><Send size={15} /> {busy ? `Consulting ${selected.name}...` : `Run Briefing with ${selected.name}`}</button>
          {error && <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>{error}</div>}
          {result && <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', whiteSpace: 'pre-wrap', fontSize: '0.83rem', maxHeight: 300, overflowY: 'auto' }}>{result.summary}</div>}
        </div>
      </div>
    </div>
  );
};
