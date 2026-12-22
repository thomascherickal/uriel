import { useEffect, useState, type SetStateAction } from 'react';
import type { SupervisorState } from '../types';
import { rolloverState } from '../services/rollover';
import { getLocalDateKey } from '../services/scheduler/scheduleMath';

export const ROLLOVER_CHECK_MS = 30_000;
const todayKey = () => getLocalDateKey(new Date());

/** Resets counters when a new day starts, including while the app stays open. */
export function useDayRollover(active: boolean, state: SupervisorState, replaceState: (u: SetStateAction<SupervisorState>) => void) {
  const [today, setToday] = useState(todayKey);

  useEffect(() => {
    const id = window.setInterval(() => setToday(todayKey()), ROLLOVER_CHECK_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (active && state.progressDay !== today) replaceState((s) => rolloverState(s, today));
  }, [active, state.progressDay, today, replaceState]);
}
