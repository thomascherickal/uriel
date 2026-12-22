import type { AssistantMessage } from '../types/chat';

export const CHAT_LIMIT = 40;

/** Union of two conversations; an answered proposal beats a pending one. */
export function mergeChat(local: AssistantMessage[] = [], remote: AssistantMessage[] = []): AssistantMessage[] {
  const byId = new Map(local.map((m) => [m.id, m]));
  for (const m of remote) {
    const mine = byId.get(m.id);
    const answered = mine?.changes?.some((c) => c.status !== 'pending');
    byId.set(m.id, answered ? mine! : m);
  }
  return [...byId.values()].sort((a, b) => a.timestamp.localeCompare(b.timestamp)).slice(-CHAT_LIMIT);
}
