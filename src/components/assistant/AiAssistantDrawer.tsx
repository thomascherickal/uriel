import React, { useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import type { AssistantTarget } from '../../lib/ai/assistant';
import { useAssistantChat, type AssistantChatArgs } from '../../hooks/useAssistantChat';
import { isConnected } from '../../lib/ai/byok';
import { AssistantEnginePicker } from './AssistantEnginePicker';
import { AssistantMessageList } from './AssistantMessageList';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';
import { VoiceDictationButton } from '../voice/VoiceDictationButton';

interface AiAssistantDrawerProps extends AssistantChatArgs {
  initialPrompt?: string | null;
  onClose: () => void;
  onOpenSettings?: () => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  initialPrompt, onClose, onOpenSettings, ...chatArgs
}) => {
  const { state, activeLabel } = chatArgs;
  const [target, setTarget] = useState<AssistantTarget>('auto');
  const [input, setInput] = useState(initialPrompt ?? '');
  const { messages, busy, ask, answer, clear } = useAssistantChat(chatArgs);
  const custom = resolveWorkspaceCustomization(state);

  const submitQuestion = (raw: string) => {
    if (busy) return;
    setInput('');
    void ask(raw, target);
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
        <AssistantEnginePicker target={target} providers={state.aiProviders} onChange={setTarget} />
        {messages.length > 0 && <button type="button" className="btn btn-sm" onClick={clear}>Clear chat</button>}
      </div>
      {!state.aiProviders.some(isConnected) && (
        <div role="note" className="pill pill-brass" style={{ whiteSpace: 'normal', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span>Add your OpenRouter key to get live, intelligent answers.</span>
          {onOpenSettings && <button type="button" className="btn btn-sm btn-primary" onClick={onOpenSettings}>Open Settings</button>}
        </div>
      )}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: '6px 2px' }}>
        {messages.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.82rem', margin: 0 }}>Context active for <strong>{activeLabel}</strong> ({state.profile.roleTitle}). Try a role prompt:</p>
            {custom.aiQuickPrompts.map((p) => <button key={p} type="button" className="btn btn-sm" style={{ textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal' }} onClick={() => submitQuestion(p)}>{p}</button>)}
          </div>
        )}
        <AssistantMessageList messages={messages} onAnswer={answer} providers={state.aiProviders} onRetry={(q, t) => { setTarget(t); void ask(q, t); }} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); submitQuestion(input); }} style={{ display: 'flex', gap: 6 }}>
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AI Assistant about this view..." />
        <VoiceDictationButton onTranscript={(t) => setInput((prev) => (prev ? `${prev} ${t}` : t))} label="Dictate question" />
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !input.trim()} aria-label="Send question"><Send size={14} /></button>
      </form>
    </aside>
  );
};
