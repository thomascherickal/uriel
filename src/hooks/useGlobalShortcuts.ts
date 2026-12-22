import { useEffect, useState } from 'react';

type Toggle = (updater: (v: boolean) => boolean) => void;

export const SHORTCUTS: Array<[keys: string, action: string]> = [
  ['Ctrl / ⌘ + K', 'Open or close the Command Palette'],
  ['Ctrl / ⌘ + Shift + A', 'Open or close the AI Assistant'],
  ['Ctrl / ⌘ + Z', 'Undo the last change'],
  ['?', 'Show or hide this shortcut list'],
  ['Esc', 'Close this shortcut list'],
];

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return Boolean(el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable));
}

/** Registers app-wide keyboard shortcuts and owns the shortcut-help overlay state. */
export function useGlobalShortcuts(setShowPalette: Toggle, setShowAssistant: Toggle, undo?: () => void) {
  const [showShortcuts, setShowShortcuts] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && !e.shiftKey && key === 'k') { e.preventDefault(); setShowPalette((v) => !v); return; }
      if (mod && e.shiftKey && key === 'a') { e.preventDefault(); setShowAssistant((v) => !v); return; }
      if (mod && !e.shiftKey && key === 'z' && !isTyping(e.target)) { e.preventDefault(); undo?.(); return; }
      if (e.key === 'Escape') { setShowShortcuts(false); return; }
      if (e.key === '?' && !mod && !isTyping(e.target)) setShowShortcuts((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setShowPalette, setShowAssistant, undo]);
  return { showShortcuts, setShowShortcuts };
}
