import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { AnchorProject, DailyHabit } from '../../types';
import { formatTimerDuration } from '../../services/supervisorState';
import { playFocusChime } from '../../services/focusEngine';

interface FocusTimerCardProps {
  projects: AnchorProject[];
  habits: DailyHabit[];
  initialMinutes: number;
  selectedTargetKey: string;
  onSelectTargetKey: (key: string) => void;
  onCompleteSession: (payload: {
    targetType: 'project' | 'habit';
    targetId: string;
    targetLabel: string;
    durationMinutes: number;
    distractions: number;
    notes: string;
  }) => void;
}

export const FocusTimerCard: React.FC<FocusTimerCardProps> = ({
  projects, habits, initialMinutes, selectedTargetKey, onSelectTargetKey, onCompleteSession,
}) => {
  const [plannedMins, setPlannedMins] = useState(initialMinutes);
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [distractions, setDistractions] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsedSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleFinish = () => {
    const [rawType, targetId] = selectedTargetKey.split(':');
    const targetType = rawType === 'habit' ? 'habit' : 'project';
    const label = targetType === 'habit'
      ? habits.find((h) => h.id === targetId)?.label ?? 'Daily Habit'
      : projects.find((p) => p.id === targetId)?.name ?? 'Anchor Project';
    playFocusChime();
    onCompleteSession({ targetType, targetId, targetLabel: label, durationMinutes: Math.max(1, Math.round(elapsedSecs / 60) || plannedMins), distractions, notes });
    setRunning(false); setElapsedSecs(0); setDistractions(0); setNotes('');
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <h2 style={{ fontSize: '1.15rem' }}>Deep-Work Focus Session</h2>
        <span className="pill pill-brass font-mono">Target {plannedMins}m</span>
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="focus-target">Linked Goal / Habit</label>
          <select id="focus-target" className="select" value={selectedTargetKey} onChange={(e) => onSelectTargetKey(e.target.value)}>
            {projects.map((p) => <option key={p.id} value={`project:${p.id}`}>Project: {p.name}</option>)}
            {habits.map((h) => <option key={h.id} value={`habit:${h.id}`}>Habit: {h.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="focus-mins">Sprint Length (mins)</label>
          <input id="focus-mins" type="number" min={5} max={180} className="input font-mono" value={plannedMins} onChange={(e) => setPlannedMins(Math.max(5, Number(e.target.value)))} />
        </div>
      </div>
      <div className="font-mono" style={{ fontSize: '2.2rem', fontWeight: 700, textAlign: 'center', padding: '6px 0' }}>
        {formatTimerDuration(elapsedSecs)}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
          {running ? <Pause size={15} /> : <Play size={15} />} {running ? 'Pause' : 'Start Focus'}
        </button>
        <button type="button" className="btn" onClick={() => setDistractions((d) => d + 1)}>
          <Plus size={14} /> Distraction ({distractions})
        </button>
        <button type="button" className="btn btn-cobalt" onClick={handleFinish}>
          <CheckCircle2 size={15} /> Complete &amp; Credit
        </button>
        <button type="button" className="btn" onClick={() => { setRunning(false); setElapsedSecs(0); }} aria-label="Reset focus timer"><RotateCcw size={14} /></button>
        <button type="button" className="btn" onClick={() => playFocusChime()} aria-label="Test focus chime"><Bell size={14} /></button>
      </div>
      <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Session output note (optional)..." />
    </div>
  );
};
