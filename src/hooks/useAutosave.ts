import { useCallback, useEffect, useRef, useState } from 'react';
import type { SupervisorState } from '../types';
import { persistVault } from '../lib/persistVault';

export const AUTOSAVE_DELAY_MS = 800;
export const AUTOSAVE_PAUSED = 'Autosave paused: press Save Screen to replace your saved vault';

interface Args {
  state: SupervisorState;
  edits: number;
  active: boolean;
  email: string;
  onSaved: (savedAt: string) => void;
}

/** Saves shortly after each edit, and at once when the page is hidden. */
export function useAutosave({ state, edits, active, email, onSaved }: Args) {
  const [paused, setPaused] = useState(false);
  const latest = useRef({ state, email, onSaved });
  const seen = useRef(edits);
  const dirty = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => { latest.current = { state, email, onSaved }; });

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    const now = new Date().toISOString();
    try {
      await persistVault({ ...latest.current.state, updatedAt: now }, latest.current.email);
      latest.current.onSaved(now);
    } catch { dirty.current = true; }
  }, []);

  useEffect(() => {
    if (seen.current === edits) return;
    seen.current = edits;
    if (!active || paused) return;
    dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
  }, [edits, active, paused, flush]);

  useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [flush]);

  const pause = useCallback(() => { dirty.current = false; window.clearTimeout(timer.current); setPaused(true); }, []);
  const resume = useCallback(() => setPaused(false), []);
  return { paused, pause, resume };
}
