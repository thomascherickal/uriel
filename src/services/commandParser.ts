import type { ScreenKey, ThemeMode } from '../types';
import { findTheme } from '../data/themes';
import { parseDue } from './capture';

export type CommandAction =
  | { type: 'navigate'; screen: ScreenKey; preview: string }
  | { type: 'toggle-theme'; preview: string }
  | { type: 'set-theme'; theme: ThemeMode; preview: string }
  | { type: 'save-vault'; preview: string }
  | { type: 'log-skips'; amount: number; preview: string }
  | { type: 'log-violin'; minutes: number; preview: string }
  | { type: 'log-habit'; keyword: string; amount: number; preview: string }
  | { type: 'ship-quota'; keyword: string; preview: string }
  | { type: 'add-milestone'; title: string; dueDate?: string; preview: string }
  | { type: 'start-focus'; minutes: number; preview: string }
  | { type: 'unknown'; raw: string; preview: string };

const SCREEN_ALIASES: Record<string, ScreenKey> = {
  command: 'command', home: 'command', focus: 'focus', cockpit: 'focus',
  slippage: 'focus', goals: 'goals', deadlines: 'goals', habits: 'habits',
  violin: 'habits', fitness: 'habits', inbox: 'inbox', gmail: 'inbox',
  mcp: 'mcp', tools: 'mcp', ai: 'ai', claude: 'ai',
  gemini: 'ai', saturday: 'saturday', report: 'saturday', scheduler: 'scheduler',
  wizard: 'wizard', setup: 'wizard', settings: 'settings', sync: 'settings',
  standalone: 'settings',
};

function parseMilestone(input: string): CommandAction | null {
  const m = /^add\s+milestone\s+(.+?)(?:\s+(?:due|by)\s+(\d{4}-\d{2}-\d{2}|today|tomorrow|(?:mon|tues|wednes|thurs|fri|satur|sun)day))?$/i.exec(input);
  if (!m) return null;
  const title = m[1].trim();
  const dueDate = m[2] ? parseDue(m[2]) : undefined;
  return { type: 'add-milestone', title, dueDate, preview: `Add milestone "${title}"${dueDate ? ` (due ${dueDate})` : ''}` };
}

export function parseCommandInput(raw: string): CommandAction {
  const input = raw.trim();
  const lower = input.toLowerCase();

  if (!input) {
    return { type: 'unknown', raw: '', preview: 'Type a command (e.g. +150 skips, violin 45m, go focus)' };
  }
  const named = findTheme(lower.replace(/^(set\s+)?theme\s+/, '').replace(/\s+theme$/, ''));
  if (named && lower !== 'dark' && lower !== 'light') {
    return { type: 'set-theme', theme: named, preview: `Switch to the ${named} theme` };
  }
  if (/^(toggle\s+)?theme$|^dark$|^light$/.test(lower)) {
    return { type: 'toggle-theme', preview: 'Switch between Dark and Light mode' };
  }
  if (/^save(\s+vault)?$/.test(lower)) {
    return { type: 'save-vault', preview: 'Encrypt and save vault to store/vault.dsv & IndexedDB' };
  }

  const goMatch = /^(?:go|open)\s+([a-z]+)$/.exec(lower);
  if (goMatch && SCREEN_ALIASES[goMatch[1]]) {
    const screen = SCREEN_ALIASES[goMatch[1]];
    return { type: 'navigate', screen, preview: `Navigate to ${screen} screen` };
  }

  const skipsMatch = /^\+?(\d+)\s*skips?$/.exec(lower);
  if (skipsMatch) {
    const amount = Number(skipsMatch[1]);
    return { type: 'log-skips', amount, preview: `Log +${amount} jump-rope skips` };
  }

  const violinMatch = /^violin\s+\+?(\d+)\s*m(?:ins?)?$/.exec(lower);
  if (violinMatch) {
    const minutes = Number(violinMatch[1]);
    return { type: 'log-violin', minutes, preview: `Log +${minutes}m focused violin practice` };
  }

  const shipMatch = /^ship\s+(app|article)$/.exec(lower);
  if (shipMatch) {
    return { type: 'ship-quota', keyword: shipMatch[1], preview: `Increment weekly ${shipMatch[1]} quota (+1)` };
  }

  const logMatch = /^log\s+(.+?)\s+\+?(\d+)\s*[a-z]*$/.exec(lower);
  if (logMatch) {
    const amount = Number(logMatch[2]);
    return { type: 'log-habit', keyword: logMatch[1], amount, preview: `Log +${amount} on habit "${logMatch[1]}"` };
  }

  const milestone = parseMilestone(input);
  if (milestone) return milestone;

  const focusMatch = /^focus\s+(\d+)\s*m?$/.exec(lower);
  if (focusMatch) {
    const minutes = Math.max(1, Number(focusMatch[1]));
    return { type: 'start-focus', minutes, preview: `Open Focus Cockpit for ${minutes}m sprint` };
  }

  return { type: 'unknown', raw: input, preview: `Unrecognized command: "${input}"` };
}
