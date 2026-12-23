import { useState } from 'react';
import type { SupervisorState } from '../types';
import type { AssistantMessage, ProposedChange } from '../types/chat';
import { askAiAssistant, type AssistantTarget } from '../lib/ai/assistant';
import { asProposal, extractChanges } from '../services/assistantActions';
import { parseCommandInput, type CommandAction } from '../services/commandParser';
import { CHAT_LIMIT } from '../services/chatMerge';

export interface AssistantChatArgs {
  state: SupervisorState;
  activeLabel: string;
  /** Saves the conversation in the encrypted vault. Without it the chat lasts while the panel is open. */
  onChangeState?: (update: (s: SupervisorState) => SupervisorState) => void;
  /** Applies a change and says what happened. */
  onRunAction?: (action: CommandAction) => string | void;
}

export function useAssistantChat({ state, activeLabel, onChangeState, onRunAction }: AssistantChatArgs) {
  const [local, setLocal] = useState<AssistantMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const messages = onChangeState ? state.assistantChat ?? [] : local;

  const update = (change: (all: AssistantMessage[]) => AssistantMessage[]) => {
    if (onChangeState) onChangeState((s) => ({ ...s, assistantChat: change(s.assistantChat ?? []).slice(-CHAT_LIMIT) }));
    else setLocal(change);
  };
  const add = (message: Omit<AssistantMessage, 'id' | 'timestamp'>) =>
    update((all) => [...all, { ...message, id: `${message.role}-${crypto.randomUUID()}`, timestamp: new Date().toISOString() }]);

  const ask = async (raw: string, target: AssistantTarget) => {
    const q = raw.trim();
    if (!q || busy) return;
    add({ role: 'user', text: q });
    const own = asProposal(q);
    if (own) {
      add({ role: 'assistant', providerName: 'Uriel', text: 'Approve this to apply it.', changes: [own] });
      return;
    }
    setBusy(true);
    try {
      const reply = await askAiAssistant(state, activeLabel, q, target, messages);
      if (reply.error) {
        add({ role: 'assistant', text: reply.summary, providerName: reply.providerName, error: true, ...(reply.rateLimited ? { retry: { question: q } } : {}) });
        return;
      }
      const { text, changes } = extractChanges(reply.summary);
      add({ role: 'assistant', text, providerName: reply.providerName, ...(changes.length ? { changes } : {}) });
    } finally { setBusy(false); }
  };

  const answer = (id: string, index: number, status: ProposedChange['status']) => {
    const change = messages.find((m) => m.id === id)?.changes?.[index];
    if (!change) return;
    const outcome = status === 'approved' ? onRunAction?.(parseCommandInput(change.command)) : undefined;
    update((all) => all.map((m) => (m.id === id ? { ...m, changes: m.changes!.map((c, i) => (i === index ? { ...c, status, ...(outcome ? { outcome } : {}) } : c)) } : m)));
  };

  return { messages, busy, ask, answer, clear: () => update(() => []) };
}
