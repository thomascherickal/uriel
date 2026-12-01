import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, Dumbbell, Music, Pause, Play, RotateCcw } from 'lucide-react';
import type { DailyHabit } from '../../types';
import { formatTimerDuration } from '../../services/supervisorState';

interface HabitInstrumentsRowProps {
  habits: DailyHabit[];
  onUpdateValue: (id: string, value: number) => void;
}

export const HabitInstrumentsRow: React.FC<HabitInstrumentsRowProps> = ({ habits, onUpdateValue }) => {
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const skipHabit = habits.find((h) => h.id === 'hab-skips');
  const muscleHabit = habits.find((h) => h.id === 'hab-muscle');
  const violinHabit = habits.find((h) => h.id === 'hab-violin');

  return (
    <div className="grid-3">
      {skipHabit && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <h3 className="card-title"><Activity size={17} style={{ color: 'var(--accent-brass)' }} /> 600 Skips (4 × 150)</h3>
            <span className="pill pill-brass font-mono">{skipHabit.currentValue}/{skipHabit.targetValue}</span>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, (skipHabit.currentValue / skipHabit.targetValue) * 100)}%` }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {[1, 2, 3, 4].map((s) => (
              <button key={s} type="button" className={`btn btn-sm ${skipHabit.currentValue >= s * 150 ? 'btn-primary' : ''}`} onClick={() => onUpdateValue(skipHabit.id, s * 150)}>#{s} · 150</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-sm" onClick={() => onUpdateValue(skipHabit.id, skipHabit.currentValue + 50)}>+50 Skips</button>
            <button type="button" className="btn btn-sm" onClick={() => onUpdateValue(skipHabit.id, 0)}>Reset</button>
          </div>
        </div>
      )}
      {muscleHabit && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <h3 className="card-title"><Dumbbell size={17} style={{ color: 'var(--accent-crimson)' }} /> 4:00 PM Muscle Block</h3>
            <span className="pill pill-crimson font-mono">LOCKED {muscleHabit.blockedTime ?? '16:00'}</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{muscleHabit.notes}</p>
          <button type="button" className={`btn ${muscleHabit.currentValue >= 1 ? 'btn-primary' : ''}`} onClick={() => onUpdateValue(muscleHabit.id, muscleHabit.currentValue >= 1 ? 0 : 1)}>
            <CheckCircle2 size={15} /> {muscleHabit.currentValue >= 1 ? '4:00 PM Workout Done!' : 'Mark 4:00 PM Done'}
          </button>
        </div>
      )}
      {violinHabit && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <h3 className="card-title"><Music size={17} style={{ color: 'var(--accent-emerald)' }} /> Violin Practice (2h)</h3>
            <span className="pill pill-emerald font-mono">{violinHabit.currentValue}/{violinHabit.targetValue}m</span>
          </div>
          <div className="font-mono" style={{ fontSize: '1.7rem', fontWeight: 700, textAlign: 'center' }}>{formatTimerDuration(elapsedSeconds)}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setTimerRunning((r) => !r)}>{timerRunning ? <Pause size={14} /> : <Play size={14} />} {timerRunning ? 'Pause' : 'Start'}</button>
            <button type="button" className="btn btn-sm" disabled={elapsedSeconds === 0} onClick={() => { onUpdateValue(violinHabit.id, violinHabit.currentValue + Math.max(1, Math.round(elapsedSeconds / 60))); setTimerRunning(false); setElapsedSeconds(0); }}><Clock size={14} /> Log</button>
            <button type="button" className="btn btn-sm" onClick={() => onUpdateValue(violinHabit.id, violinHabit.currentValue + 30)}>+30m</button>
            <button type="button" className="btn btn-sm" onClick={() => { setTimerRunning(false); setElapsedSeconds(0); }} aria-label="Reset violin timer"><RotateCcw size={13} /></button>
          </div>
        </div>
      )}
    </div>
  );
};
