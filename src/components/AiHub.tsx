import React, { useState } from 'react';
import { Bot, CheckCircle2, KeyRound, Send, ShieldCheck, Sparkles } from 'lucide-react';
import type { AiProviderConfig, AiProviderId, SupervisorState } from '../types';
import { runSupervisorBriefing, type SupervisorBriefingResult } from '../lib/aiClient';

interface AiHubProps {
  state: SupervisorState;
  onChangeProviders: (next: AiProviderConfig[]) => void;
}

const QUICK_PROMPTS = [
  'Give me my top 3 non-negotiable milestones for today and protect my 4:00 PM workout + 2h violin.',
  'Audit my 30-day Book Editing & Marketing plan for the Dec 31 deadline.',
  'Review my Sentinel-RAG Python milestones for Dec 15 and flag highest technical risk.',
  'Build a focused weekly plan to advance my Rust Systems Developer remote US portfolio.',
];

export const AiHub: React.FC<AiHubProps> = ({ state, onChangeProviders }) => {
  const defaultProviders = state.aiProviders.filter((p) => p.isDefault);
  const primaryDefault = defaultProviders[0] ?? state.aiProviders[0];
  const [activeId, setActiveId] = useState<AiProviderId>(primaryDefault.id);
  const [prompt, setPrompt] = useState(QUICK_PROMPTS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SupervisorBriefingResult | null>(null);

  const selected =
    state.aiProviders.find((p) => p.id === activeId) ?? primaryDefault;

  const updateProvider = (id: AiProviderId, patch: Partial<AiProviderConfig>) => {
    onChangeProviders(
      state.aiProviders.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const toggleDefault = (provider: AiProviderConfig) => {
    const nextDefault = !provider.isDefault;
    // Keep at least one default engine active
    if (!nextDefault && defaultProviders.length <= 1) return;
    updateProvider(provider.id, {
      isDefault: nextDefault,
      permissionGranted: nextDefault ? true : provider.permissionGranted,
    });
  };

  const handleRun = async (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q) return;
    setError(null);
    setBusy(true);
    try {
      const out = await runSupervisorBriefing(selected, state, q);
      setResult(out);
      updateProvider(selected.id, { lastTestedAt: out.generatedAt });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Multi-AI Customization · Claude &amp; Gemini Pre-Selected as Dual Defaults</div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>
              AI Supervisor Engine (Claude, Gemini, ChatGPT, Grok &amp; More)
            </h2>
          </div>
          <span className="pill pill-brass">
            Defaults: {defaultProviders.map((p) => p.name).join(' + ') || 'Claude + Gemini'}
          </span>
        </div>

        <div className="grid-4" style={{ marginBottom: 16 }}>
          {state.aiProviders.map((ai) => (
            <button
              key={ai.id}
              type="button"
              onClick={() => setActiveId(ai.id)}
              style={{
                textAlign: 'left',
                padding: 12,
                borderRadius: 11,
                cursor: 'pointer',
                background:
                  ai.id === activeId ? 'var(--accent-brass-soft)' : 'var(--bg-canvas)',
                border:
                  ai.id === activeId
                    ? '1px solid var(--accent-brass)'
                    : '1px solid var(--border-hairline)',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Bot size={14} /> {ai.name}
                </strong>
                {ai.isDefault && <span className="pill pill-brass">DEFAULT</span>}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)' }}>
                {ai.vendor} · <span className="font-mono">{ai.defaultModel}</span>
              </div>
              <div style={{ fontSize: '0.72rem', marginTop: 4, color: ai.permissionGranted ? 'var(--accent-emerald)' : 'var(--ink-muted)' }}>
                {ai.permissionGranted ? 'Permission Granted' : 'Awaiting Permission'}
                {ai.apiKey ? ' · Key Encrypted' : ''}
              </div>
            </button>
          ))}
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Provider Settings */}
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.05rem' }}>
                {selected.name} Configuration
              </h3>
              <button
                type="button"
                className={`btn btn-sm ${selected.isDefault ? 'btn-primary' : ''}`}
                disabled={selected.isDefault && defaultProviders.length <= 1}
                onClick={() => toggleDefault(selected)}
              >
                <CheckCircle2 size={14} /> {selected.isDefault ? 'Default Engine (On)' : 'Add as Default'}
              </button>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selected.permissionGranted}
                onChange={(e) => updateProvider(selected.id, { permissionGranted: e.target.checked })}
              />
              <ShieldCheck size={15} style={{ color: 'var(--accent-emerald)' }} />
              I grant Digital Supervisor permission to access {selected.name} for personalizing my workflow
            </label>

            <div className="field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <KeyRound size={12} /> {selected.name} API Key (Encrypted in AES-256-GCM Vault)
              </label>
              <input
                type="password"
                className="input font-mono"
                value={selected.apiKey}
                onChange={(e) => updateProvider(selected.id, { apiKey: e.target.value })}
                placeholder={selected.id === 'ollama' ? 'Not required for local Ollama' : 'sk-...'}
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Model ID</label>
                <input
                  className="input font-mono"
                  value={selected.defaultModel}
                  onChange={(e) => updateProvider(selected.id, { defaultModel: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Endpoint URL</label>
                <input
                  className="input font-mono"
                  value={selected.endpointUrl}
                  onChange={(e) => updateProvider(selected.id, { endpointUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Supervisor System Directive</label>
              <textarea
                className="textarea"
                value={selected.customSystemDirective}
                onChange={(e) =>
                  updateProvider(selected.id, { customSystemDirective: e.target.value })
                }
              />
            </div>
          </div>

          {/* Live AI Supervisor Console */}
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Sparkles size={16} style={{ color: 'var(--accent-brass)' }} /> Live Supervisor Briefing
              </h3>
              <span className="pill pill-cobalt">{selected.name}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setPrompt(qp);
                    void handleRun(qp);
                  }}
                >
                  Preset #{idx + 1}
                </button>
              ))}
            </div>

            <textarea
              className="textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask your Digital Supervisor to prioritize today, audit deadlines, or tailor your plan..."
            />

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void handleRun()}
            >
              <Send size={15} />
              {busy ? `Consulting ${selected.name}...` : `Run Briefing with ${selected.name}`}
            </button>

            {error && (
              <div
                role="alert"
                style={{
                  padding: 10,
                  borderRadius: 9,
                  background: 'var(--accent-crimson-soft)',
                  border: '1px solid var(--accent-crimson)',
                  color: 'var(--accent-crimson)',
                  fontSize: '0.82rem',
                }}
              >
                {error}
              </div>
            )}

            {result && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.84rem',
                  lineHeight: 1.55,
                  maxHeight: 340,
                  overflowY: 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="pill pill-emerald">{result.providerName}</span>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                    {result.mode === 'live-api' ? 'LIVE API' : 'LOCAL ENGINE'}
                  </span>
                </div>
                {result.summary}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
