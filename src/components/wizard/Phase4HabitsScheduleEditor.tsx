import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DailyHabit, DailyScheduleConfig, FrequencyCadence, SleepTimerConfig, TimeBlock } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';
import { Phase4TimeBlocksSubEditor } from './Phase4TimeBlocksSubEditor';

interface Phase4HabitsScheduleEditorProps {
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
  workStart: string;
  dailySchedule: DailyScheduleConfig;
  sleepTimer: SleepTimerConfig;
  onHabits: (next: DailyHabit[]) => void;
  onTimeBlocks: (next: TimeBlock[]) => void;
  onDailySchedule: (next: DailyScheduleConfig) => void;
  onSleepTimer: (next: SleepTimerConfig) => void;
}

const HABIT_CATS: DailyHabit['category'][] = ['fitness', 'craft', 'mind', 'comms', 'custom'];

export const Phase4HabitsScheduleEditor: React.FC<Phase4HabitsScheduleEditorProps> = ({
  habits, timeBlocks, workStart, dailySchedule, sleepTimer,
  onHabits, onTimeBlocks, onDailySchedule, onSleepTimer,
}) => {
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState(60);
  const [unit, setUnit] = useState('mins');
  const [blockedTime, setBlockedTime] = useState('');

  const patchHabit = (id: string, patch: Partial<DailyHabit>) =>
    onHabits(habits.map((h) => (h.id === id ? { ...h, ...patch } : h)));

  const addHabit = () => {
    if (!label.trim()) return;
    onHabits([...habits, {
      id: `hab-${Date.now()}`, label: label.trim(), category: 'custom', targetValue: Math.max(1, target),
      currentValue: 0, unit: unit.trim() || 'mins', frequency: 'daily', blockedTime: blockedTime || undefined,
    }]);
    setLabel(''); setBlockedTime('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="eyebrow">Daily Non-Negotiable Habits ({habits.length})</div>
      {habits.map((h) => (
        <div key={h.id} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="field" style={{ flex: '2 1 180px' }}><label>Habit Name</label><input className="input" aria-label={`Habit name ${h.id}`} value={h.label} onChange={(e) => patchHabit(h.id, { label: e.target.value })} /></div>
            <div className="field" style={{ flex: '1 1 110px' }}>
              <label>Category</label>
              <select className="select" aria-label={`Habit cat ${h.id}`} value={h.category} onChange={(e) => patchHabit(h.id, { category: e.target.value as DailyHabit['category'] })}>
                {HABIT_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field" style={{ flex: '1 1 90px' }}><label>Unit</label><input className="input" aria-label={`Habit unit ${h.id}`} value={h.unit} onChange={(e) => patchHabit(h.id, { unit: e.target.value })} /></div>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onHabits(habits.filter((x) => x.id !== h.id))}><Trash2 size={13} /> Remove</button>
          </div>
          <div className="grid-4" style={{ gap: 6 }}>
            <div className="field"><label>Target</label><input type="number" min={1} aria-label={`Habit target ${h.id}`} className="input font-mono" value={h.targetValue} onChange={(e) => patchHabit(h.id, { targetValue: Math.max(1, Number(e.target.value) || 1) })} /></div>
            <div className="field"><label>Current</label><input type="number" min={0} aria-label={`Habit current ${h.id}`} className="input font-mono" value={h.currentValue} onChange={(e) => patchHabit(h.id, { currentValue: Math.max(0, Number(e.target.value) || 0) })} /></div>
            <div className="field"><label>Max Limit</label><input type="number" min={1} aria-label={`Habit max ${h.id}`} className="input font-mono" value={h.maxLimit ?? ''} onChange={(e) => patchHabit(h.id, { maxLimit: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field"><label>Blocked Time</label><input type="time" aria-label={`Habit blocked ${h.id}`} className="input font-mono" value={h.blockedTime ?? ''} onChange={(e) => patchHabit(h.id, { blockedTime: e.target.value || undefined })} /></div>
          </div>
          <div className="grid-4" style={{ gap: 6 }}>
            <div className="field">
              <label>Frequency</label>
              <select className="select" aria-label={`Habit freq ${h.id}`} value={h.frequency ?? 'daily'} onChange={(e) => patchHabit(h.id, { frequency: e.target.value as FrequencyCadence })}>
                {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="field"><label>Duration (m)</label><input type="number" min={1} aria-label={`Habit duration ${h.id}`} className="input font-mono" value={h.durationMinutes ?? ''} onChange={(e) => patchHabit(h.id, { durationMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field"><label>Segments</label><input type="number" min={1} aria-label={`Habit segments ${h.id}`} className="input font-mono" value={h.segments ?? ''} onChange={(e) => patchHabit(h.id, { segments: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field"><label>Notes</label><input className="input" aria-label={`Habit notes ${h.id}`} value={h.notes ?? ''} onChange={(e) => patchHabit(h.id, { notes: e.target.value || undefined })} /></div>
          </div>
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end', gap: 6 }}>
        <div className="field"><label>Habit Name</label><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g., Focused Practice" /></div>
        <div className="grid-2" style={{ gap: 4 }}>
          <div className="field"><label>Target</label><input type="number" min={1} className="input font-mono" value={target} onChange={(e) => setTarget(Number(e.target.value))} /></div>
          <div className="field"><label>Unit</label><input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} /></div>
        </div>
        <div className="field"><label>Blocked Time</label><input type="time" className="input font-mono" value={blockedTime} onChange={(e) => setBlockedTime(e.target.value)} /></div>
        <button type="button" className="btn btn-primary" onClick={addHabit}><Plus size={14} /> Add Habit</button>
      </div>
      <Phase4TimeBlocksSubEditor
        timeBlocks={timeBlocks} workStart={workStart} dailySchedule={dailySchedule} sleepTimer={sleepTimer}
        onTimeBlocks={onTimeBlocks} onDailySchedule={onDailySchedule} onSleepTimer={onSleepTimer}
      />
    </div>
  );
};
