import { useCallback, useRef, useState } from 'react';
import { getLocalDateKey } from '../services/scheduler/scheduleMath';

export type CheckInMode = 'checkin' | 'review';
const todayFor = (mode: CheckInMode) => `${mode} ${getLocalDateKey(new Date())}`;

/** Which daily popup is showing. One closed by the user does not come back by itself that day. */
export function useCheckInPrompt() {
  const [mode, setMode] = useState<CheckInMode | null>(null);
  const dismissed = useRef(new Set<string>());
  const trigger = useCallback((next: CheckInMode) => {
    if (!dismissed.current.has(todayFor(next))) setMode((current) => current ?? next);
  }, []);
  const close = useCallback(() => setMode(null), []);
  const dismiss = () => {
    if (mode) dismissed.current.add(todayFor(mode));
    setMode(null);
  };
  return { mode, open: setMode, trigger, close, dismiss };
}
