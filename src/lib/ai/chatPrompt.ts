import type { AssistantMessage } from '../../types/chat';

export const ANSWER_RULES = `Answer the request directly and concisely in Markdown. Only when asked for a briefing or a day plan, cover the top milestones, deadline risks and the next 90-minute action.
To propose a change to the user's data, add one line per change in exactly one of these forms. The user approves each one before it happens, so never claim it is done.
ACTION: add milestone <title> [to <project name>] [due YYYY-MM-DD]
ACTION: log <habit name> <number>
ACTION: ship app
ACTION: ship article
ACTION: focus <minutes>`;

/** The last few turns, so follow-up questions make sense. */
export function formatHistory(history: AssistantMessage[]): string {
  if (history.length === 0) return '';
  const turns = history.slice(-8).map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.slice(0, 600)}`);
  return `CONVERSATION SO FAR:\n${turns.join('\n')}\n\n`;
}
