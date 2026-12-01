import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import type { AiProviderConfig, AiProviderId, SupervisorState } from '../../types';
import { fetchLatestModelsForProvider, runSupervisorBriefing, type SupervisorBriefingResult } from '../../lib/aiClient';
import { toggleDefaultAiProvider } from '../../services/supervisorState';
import { AiConfigPane } from '../ai/AiConfigPane';

interface SingleAiProviderCardProps {
  state: SupervisorState;
  providerId: AiProviderId;
  onChangeProviders: (next: AiProviderConfig[]) => void;
}

export const SingleAiProviderCard: React.FC<SingleAiProviderCardProps> = ({
  state, providerId, onChangeProviders,
}) => {
  const selected = state.aiProviders.find((p) => p.id === providerId) ?? state.aiProviders[0];
  const defaultCount = state.aiProviders.filter((p) => p.isDefault).length;
  const [prompt, setPrompt] = useState('Give me my top 3 non-negotiable milestones today and protect 4:00 PM workout + 2h violin.');
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SupervisorBriefingResult | null>(null);
  const fetchedForRef = useRef<string | null>(null);

  const patchProvider = (patch: Partial<AiProviderConfig>) =>
    onChangeProviders(state.aiProviders.map((p) => (p.id === selected.id ? { ...p, ...patch } : p)));

  useEffect(() => {
    if (fetchedForRef.current === selected.id) return;
    fetchedForRef.current = selected.id;
    let cancelled = false;
    void fetchLatestModelsForProvider(selected).then(({ models }) => {
      if (!cancelled && models.join(',') !== (selected.availableModels ?? []).join(',')) {
        onChangeProviders(state.aiProviders.map((p) => (p.id === selected.id ? { ...p, availableModels: models } : p)));
      }
    });
    return () => { cancelled = true; };
  }, [selected, state.aiProviders, onChangeProviders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const { models } = await fetchLatestModelsForProvider(selected);
      patchProvider({ availableModels: models });
    } finally { setRefreshing(false); }
  };

  const handleRun = async () => {
    if (!prompt.trim()) return;
    setError(null); setBusy(true);
    try {
      const out = await runSupervisorBriefing(selected, state, prompt.trim());
      setResult(out);
      patchProvider({ lastTestedAt: out.generatedAt });
    } catch (err) { setError(err instanceof Error ? err.message : 'AI request failed.'); } finally { setBusy(false); }
  };

  return (
    <section className="card detail-single-card" aria-label={`${selected.name} Detail Card`}>
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">AI Engine · {selected.vendor} · Auto-Populated Latest Models</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}><Bot size={19} style={{ color: 'var(--accent-brass)' }} /> {selected.name}</h2>
        </div>
        <span className="pill pill-brass font-mono">{selected.defaultModel}</span>
      </div>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <AiConfigPane selected={selected} canDisableDefault={defaultCount > 1} refreshingModels={refreshing} onRefreshModels={() => void handleRefresh()} onToggleDefault={() => onChangeProviders(toggleDefaultAiProvider(state.aiProviders, selected.id))} onPatch={patchProvider} />
        <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 7 }}><Sparkles size={15} style={{ color: 'var(--accent-brass)' }} /> Live Briefing with {selected.name}</h3>
          <textarea className="textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void handleRun()}><Send size={14} /> {busy ? `Consulting ${selected.name}...` : `Run Briefing with ${selected.name}`}</button>
          {error && <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>{error}</div>}
          {result && <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', whiteSpace: 'pre-wrap', fontSize: '0.83rem', maxHeight: 300, overflowY: 'auto' }}>{result.summary}</div>}
        </div>
      </div>
    </section>
  );
};
