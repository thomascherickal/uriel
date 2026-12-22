import { parseCommandInput, type CommandAction } from './commandParser';
import type { ProposedChange } from '../types/chat';

const CHANGES = new Set<CommandAction['type']>(['add-milestone', 'log-habit', 'log-skips', 'log-violin', 'ship-quota', 'start-focus']);
const ACTION_LINE = /^[\s>*-]*ACTION:\s*(.+?)\s*$/i;

/** A command that changes data, or null for anything else. */
export function asProposal(command: string): ProposedChange | null {
  const action = parseCommandInput(command.replace(/[`*]/g, ''));
  if (!CHANGES.has(action.type)) return null;
  return { command: command.replace(/[`*]/g, ''), label: action.preview, status: 'pending' };
}

/** Splits a reply into the text to show and up to five proposed changes. */
export function extractChanges(reply: string): { text: string; changes: ProposedChange[] } {
  const changes: ProposedChange[] = [];
  const kept = reply.split('\n').filter((line) => {
    const match = ACTION_LINE.exec(line);
    const proposal = match && asProposal(match[1]);
    if (proposal && !changes.some((c) => c.command === proposal.command)) changes.push(proposal);
    return !proposal;
  });
  return { text: kept.join('\n').trim(), changes: changes.slice(0, 5) };
}
