import { useCallback, useEffect, useRef, useState } from 'react';

/** Counts elapsed seconds from the clock, so a sleeping or background tab loses no time. */
export function useCountdown(limitSecs: number, onReach: () => void) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const bankedMs = useRef(0);
  const reach = useRef(onReach);
  useEffect(() => { reach.current = onReach; });

  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => {
      const secs = Math.min(limitSecs, Math.floor((bankedMs.current + Date.now() - startedAt) / 1000));
      setElapsedSecs(secs);
      if (secs < limitSecs) return;
      window.clearInterval(id);
      bankedMs.current = 0;
      setStartedAt(null);
      setElapsedSecs(0);
      reach.current();
    };
    const id = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [startedAt, limitSecs]);

  const start = useCallback(() => setStartedAt(Date.now()), []);
  const pause = useCallback(() => {
    if (startedAt !== null) bankedMs.current += Date.now() - startedAt;
    setStartedAt(null);
  }, [startedAt]);
  const reset = useCallback(() => { bankedMs.current = 0; setStartedAt(null); setElapsedSecs(0); }, []);

  return { elapsedSecs, running: startedAt !== null, start, pause, reset };
}
