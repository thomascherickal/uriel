import { useCallback, useState, type SetStateAction } from 'react';
import type { SupervisorState } from '../types';
import { syncGlobalTimings } from '../services/timingSync';

export const UNDO_LIMIT = 20;
/** Edits closer together than this (such as typing) undo as one step. */
const GROUP_MS = 1000;

interface Box { state: SupervisorState; past: SupervisorState[]; at: number; edits: number }

const sameData = (a: SupervisorState, b: SupervisorState) =>
  (Object.keys({ ...a, ...b }) as (keyof SupervisorState)[]).every((k) => k === 'updatedAt' || a[k] === b[k]);

const resolve = (prev: SupervisorState, u: SetStateAction<SupervisorState>) => (typeof u === 'function' ? u(prev) : u);

/** App state with an undo history. `setState` records an edit; `replaceState` loads data without one. */
export function useUndoableState(init: () => SupervisorState) {
  const [box, setBox] = useState<Box>(() => ({ state: init(), past: [], at: 0, edits: 0 }));

  const setState = useCallback((u: SetStateAction<SupervisorState>) => {
    const now = Date.now();
    setBox((b) => {
      const next = resolve(b.state, u);
      // Saving only stamps the time, which is not an edit worth undoing.
      if (sameData(b.state, next)) return { ...b, state: next };
      // The edit time decides which copy is newer when two devices are merged.
      const state = { ...syncGlobalTimings(b.state, next), updatedAt: new Date(now).toISOString() };
      const past = now - b.at < GROUP_MS && b.past.length ? b.past : [...b.past, b.state].slice(-UNDO_LIMIT);
      return { state, past, at: now, edits: b.edits + 1 };
    });
  }, []);

  const replaceState = useCallback((u: SetStateAction<SupervisorState>) => {
    setBox((b) => {
      const next = resolve(b.state, u);
      return next === b.state ? b : { ...b, state: syncGlobalTimings(b.state, next), past: [], at: 0 };
    });
  }, []);

  const undo = useCallback(() => {
    setBox((b) => (b.past.length ? { state: b.past[b.past.length - 1], past: b.past.slice(0, -1), at: 0, edits: b.edits + 1 } : b));
  }, []);

  return { state: box.state, edits: box.edits, canUndo: box.past.length > 0, setState, replaceState, undo };
}
