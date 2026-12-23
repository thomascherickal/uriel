import React from 'react';
import type { AiProviderConfig } from '../../types';
import type { AssistantMessage, ProposedChange } from '../../types/chat';
import type { AssistantTarget } from '../../lib/ai/assistant';
import { RetryWithModel } from './RetryWithModel';
import { Markdown } from '../common/Markdown';

const NO_PROVIDERS: AiProviderConfig[] = [];

interface AssistantMessageListProps {
  messages: AssistantMessage[];
  onAnswer: (id: string, index: number, status: ProposedChange['status']) => void;
  providers?: AiProviderConfig[];
  onRetry?: (question: string, target: AssistantTarget) => void;
}

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({ messages, onAnswer, providers = NO_PROVIDERS, onRetry }) => (
  <>
    {messages.map((m) => (
      <div key={m.id} role={m.error ? 'alert' : undefined} className={m.error ? 'chat-error' : undefined} style={{ padding: 10, borderRadius: 10, background: m.role === 'user' ? 'var(--bg-elevated)' : m.error ? undefined : 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', fontSize: '0.84rem' }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>{m.role === 'user' ? 'You' : (m.providerName ?? 'AI Assistant')}</div>
        {m.role === 'user' || m.error ? <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div> : <Markdown text={m.text} />}
        {m.changes?.map((c, i) => (
          <div key={c.command} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
            <span style={{ flex: 1, minWidth: 140 }}>{c.label}</span>
            {c.status === 'pending' ? (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onAnswer(m.id, i, 'approved')}>Approve</button>
                <button type="button" className="btn btn-sm" onClick={() => onAnswer(m.id, i, 'dismissed')}>Dismiss</button>
              </>
            ) : <span className="pill">{c.status === 'approved' ? (c.outcome ?? 'Approved') : 'Dismissed'}</span>}
          </div>
        ))}
        {m.retry && onRetry && <RetryWithModel question={m.retry.question} providers={providers} onRetry={onRetry} />}
      </div>
    ))}
  </>
);
