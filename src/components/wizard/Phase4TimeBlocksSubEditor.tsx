import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DailyScheduleConfig, FrequencyCadence, SleepTimerConfig, TimeBlock } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';
import { suggestNextBlockWindow } from '../../services/autoPopulate';

interface Phase4TimeBlocksSubEditorProps {
  timeBlocks: TimeBlock[];
  workStart: string;
  dailySchedule: DailyScheduleConfig;
  sleepTimer: SleepTimerConfig;
  onTimeBlocks: (next: TimeBlock[]) => void;
  onDailySchedule: (next: DailyScheduleConfig) => void;
  onSleepTimer: (next: SleepTimerConfig) => void;
}

export const Phase4TimeBlocksSubEditor: React.FC<Phase4TimeBlocksSubEditorProps> = ({
  timeBlocks, workStart, dailySchedule, sleepTimer, onTimeBlocks, onDailySchedule, onSleepTimer,
}) => {
  const initialSlot = suggestNextBlockWindow(timeBlocks, workStart);
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState('Deep Work');
  const [start, setStart] = useState(initialSlot.start);
  const [end, setEnd] = useState(initialSlot.end);

  const patchBlock = (id: string, patch: Partial<TimeBlock>) =>
    onTimeBlocks(timeBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const addBlock = () => {
    if (!title.trim()) return;
    const next = [...timeBlocks, { id: `tb-${Date.now()}`, start, end, title: title.trim(), pillar: pillar.trim() || 'Focus', frequency: 'daily' as FrequencyCadence, locked: false, done: false }];
    onTimeBlocks(next);
    const slot = suggestNextBlockWindow(next, workStart);
    setStart(slot.start); setEnd(slot.end); setTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-hairline)' }}>
      <div className="eyebrow">Daily Check-In, Review &amp; Sleep Schedule</div>
      <div className="grid-4" style={{ gap: 8 }}>
        <div className="field"><label>Daily Check-In</label><input type="time" aria-label="Wizard check-in time" className="input font-mono" value={dailySchedule.timeOfDay} onChange={(e) => onDailySchedule({ ...dailySchedule, timeOfDay: e.target.value })} /></div>
        <div className="field"><label>Daily Review</label><input type="time" aria-label="Wizard review time" className="input font-mono" value={dailySchedule.reviewTimeOfDay ?? '16:00'} onChange={(e) => onDailySchedule({ ...dailySchedule, reviewTimeOfDay: e.target.value })} /></div>
        <div className="field"><label>Bedtime Start</label><input type="time" aria-label="Wizard bedtime start" className="input font-mono" value={sleepTimer.bedtimeStart} onChange={(e) => onSleepTimer({ ...sleepTimer, bedtimeStart: e.target.value })} /></div>
        <div className="field"><label>Wake / Bedtime End</label><input type="time" aria-label="Wizard bedtime end" className="input font-mono" value={sleepTimer.bedtimeEnd} onChange={(e) => onSleepTimer({ ...sleepTimer, bedtimeEnd: e.target.value })} /></div>
      </div>

      <div className="eyebrow">Daily Schedule Time Blocks ({timeBlocks.length})</div>
      {timeBlocks.map((b) => (
        <div key={b.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="field" style={{ flex: '2 1 180px' }}><label>Block Task Title</label><input className="input" aria-label={`Block title ${b.id}`} value={b.title} onChange={(e) => patchBlock(b.id, { title: e.target.value })} /></div>
            <div className="field" style={{ flex: '1 1 120px' }}><label>Pillar</label><input className="input" aria-label={`Block pillar ${b.id}`} value={b.pillar} onChange={(e) => patchBlock(b.id, { pillar: e.target.value })} /></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', paddingBottom: 8 }}>
              <input type="checkbox" aria-label={`Block locked ${b.id}`} checked={Boolean(b.locked)} onChange={(e) => patchBlock(b.id, { locked: e.target.checked })} /> Locked
            </label>
            <button type="button" className="btn btn-sm btn-danger" aria-label={`Remove block ${b.title}`} onClick={() => onTimeBlocks(timeBlocks.filter((x) => x.id !== b.id))}><Trash2 size={12} /></button>
          </div>
          <div className="grid-4" style={{ gap: 6 }}>
            <div className="field"><label>Start</label><input type="time" aria-label={`Block start ${b.id}`} className="input font-mono" value={b.start} onChange={(e) => patchBlock(b.id, { start: e.target.value })} /></div>
            <div className="field"><label>End</label><input type="time" aria-label={`Block end ${b.id}`} className="input font-mono" value={b.end} onChange={(e) => patchBlock(b.id, { end: e.target.value })} /></div>
            <div className="field">
              <label>Frequency</label>
              <select className="select" aria-label={`Block freq ${b.id}`} value={b.frequency ?? 'daily'} onChange={(e) => patchBlock(b.id, { frequency: e.target.value as FrequencyCadence })}>
                {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="field"><label>Max Mins</label><input type="number" min={5} aria-label={`Block max mins ${b.id}`} className="input font-mono" value={b.maxDurationMinutes ?? ''} onChange={(e) => patchBlock(b.id, { maxDurationMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
          </div>
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end', gap: 6 }}>
        <div className="field"><label>Add Schedule Block</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Deep Work Block" /></div>
        <div className="field"><label>Pillar</label><input className="input" value={pillar} onChange={(e) => setPillar(e.target.value)} /></div>
        <div className="grid-2" style={{ gap: 4 }}>
          <div className="field"><label>Start</label><input type="time" className="input font-mono" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div className="field"><label>End</label><input type="time" className="input font-mono" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        </div>
        <button type="button" className="btn btn-primary" onClick={addBlock}><Plus size={14} /> Add Block</button>
      </div>
    </div>
  );
};
