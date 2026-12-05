import React, { useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { askAiAssistant, type AssistantMessage, type AssistantTarget } from '../../lib/ai/assistant';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';
import { VoiceDictationButton } from '../voice/VoiceDictationButton';

interface AiAssistantDrawerProps {
  state: SupervisorState;
  activeLabel: string;
  initialPrompt?: string | null;
  onClose: () => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  state, activeLabel, initialPrompt, onClose,
}) => {
  const [target, setTarget] = useState<AssistantTarget>('auto');
  const [input, setInput] = useState(initialPrompt ?? '');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const custom = resolveWorkspaceCustomization(state);

  const submitQuestion = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    const now = new Date().toISOString();
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q, timestamp: now }]);
    setInput('');
    setBusy(true);
    try {
      const reply = await askAiAssistant(state, activeLabel, q, target);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: reply.summary, providerName: reply.providerName, timestamp: new Date().toISOString() },
      ]);
    } finally { setBusy(false); }
  };

  return (
    <aside
      className="no-print"
      aria-label="AI Assistant"
      style={{
        width: 'min(360px, 100vw)',
        flexShrink: 0,
        borderLeft: '1px solid var(--border-hairline)',
        background: 'var(--bg-surface)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 14,
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bot size={18} style={{ color: 'var(--accent-brass)' }} />
          <strong>AI Assistant</strong>
        </div>
        <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Hide AI Assistant"><X size={14} /></button>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="pill pill-brass"><Sparkles size={12} /> Context: {activeLabel}</span>
        <select className="input" aria-label="Select AI Assistant engine" value={target} onChange={(e) => setTarget(e.target.value as AssistantTarget)} style={{ flex: 1, minWidth: 160 }}>
          <option value="auto">Auto (Active AI Hub)</option>
          <option value="cli:claude">Local CLI: Claude</option>
          <option value="cli:gemini">Local CLI: Gemini</option>
          <option value="cli:codex">Local CLI: Codex</option>
          {state.aiProviders.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.defaultModel})</option>
          ))}
        </select>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: '6px 2px' }}>
        {messages.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.82rem', margin: 0 }}>Context active for <strong>{activeLabel}</strong> ({state.profile.roleTitle}). Try a role prompt:</p>
            {custom.aiQuickPrompts.map((p) => <button key={p} type="button" className="btn btn-sm" style={{ textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal' }} onClick={() => void submitQuestion(p)}>{p}</button>)}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} style={{ padding: 10, borderRadius: 10, background: m.role === 'user' ? 'var(--bg-elevated)' : 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', fontSize: '0.84rem', whiteSpace: 'pre-wrap' }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>{m.role === 'user' ? 'You' : (m.providerName ?? 'AI Assistant')}</div>
            {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void submitQuestion(input); }} style={{ display: 'flex', gap: 6 }}>
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AI Assistant about this view..." />
        <VoiceDictationButton onTranscript={(t) => setInput((prev) => (prev ? `${prev} ${t}` : t))} label="Dictate question" />
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !input.trim()} aria-label="Send question"><Send size={14} /></button>
      </form>
    </aside>
  );
};
