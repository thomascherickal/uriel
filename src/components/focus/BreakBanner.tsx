import React, { useEffect } from 'react';
import { useCountdown } from '../../hooks/useCountdown';
import { formatTimerDuration } from '../../services/supervisorState';
import { playFocusChime } from '../../services/focusEngine';

/** Break countdown that starts by itself after a finished sprint. */
export const BreakBanner: React.FC<{ minutes: number; onEnd: () => void }> = ({ minutes, onEnd }) => {
  const rest = useCountdown(minutes * 60, () => { playFocusChime(); onEnd(); });
  const { start } = rest;
  useEffect(() => { start(); }, [start]);
  return (
    <div role="status" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
      <span className="pill pill-emerald font-mono">Break {formatTimerDuration(minutes * 60 - rest.elapsedSecs)}</span>
      <button type="button" className="btn btn-sm" onClick={onEnd}>Skip break</button>
    </div>
  );
};
