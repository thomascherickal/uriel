import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { FrequencyCadence, MilestoneItem } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';

interface Phase2MilestoneListProps {
  projectId: string;
  defaultDueDate: string;
  milestones: MilestoneItem[];
  onChange: (next: MilestoneItem[]) => void;
}

const PRIORITIES: MilestoneItem['priority'][] = ['critical', 'high', 'medium'];

export const Phase2MilestoneList: React.FC<Phase2MilestoneListProps> = ({
  projectId, defaultDueDate, milestones, onChange,
}) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [schedTime, setSchedTime] = useState('');

  const patchMs = (id: string, patch: Partial<MilestoneItem>) =>
    onChange(milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const addMs = () => {
    if (!title.trim()) return;
    onChange([...milestones, {
      id: `${projectId}-ms-${Date.now()}`, title: title.trim(), dueDate: dueDate || defaultDueDate,
      scheduledTime: schedTime || undefined, frequency: 'once', done: false, priority: 'high',
    }]);
    setTitle(''); setSchedTime('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border-hairline)' }}>
      <div className="eyebrow">Milestones &amp; Tasks ({milestones.length})</div>
      {milestones.map((m) => (
        <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8, borderRadius: 8, background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" aria-label={`Done ${m.id}`} checked={m.done} onChange={(e) => patchMs(m.id, { done: e.target.checked })} />
            <input className="input" aria-label={`Milestone title ${m.id}`} value={m.title} onChange={(e) => patchMs(m.id, { title: e.target.value })} placeholder="Task / milestone name" style={{ flex: 1 }} />
            <button type="button" className="btn btn-sm btn-danger" aria-label={`Remove milestone ${m.title}`} onClick={() => onChange(milestones.filter((x) => x.id !== m.id))}><Trash2 size={12} /></button>
          </div>
          <div className="grid-4" style={{ gap: 6 }}>
            <div className="field"><label>Due Date</label><input type="date" aria-label={`Milestone due ${m.id}`} className="input font-mono" value={m.dueDate} onChange={(e) => patchMs(m.id, { dueDate: e.target.value })} /></div>
            <div className="field"><label>Schedule Time</label><input type="time" aria-label={`Milestone time ${m.id}`} className="input font-mono" value={m.scheduledTime ?? ''} onChange={(e) => patchMs(m.id, { scheduledTime: e.target.value || undefined })} /></div>
            <div className="field">
              <label>Frequency</label>
              <select className="select" aria-label={`Milestone freq ${m.id}`} value={m.frequency ?? 'once'} onChange={(e) => patchMs(m.id, { frequency: e.target.value as FrequencyCadence })}>
                {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="grid-2" style={{ gap: 4 }}>
              <div className="field">
                <label>Priority</label>
                <select className="select" aria-label={`Milestone priority ${m.id}`} value={m.priority} onChange={(e) => patchMs(m.id, { priority: e.target.value as MilestoneItem['priority'] })}>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="field"><label>Limit (m)</label><input type="number" min={5} aria-label={`Milestone limit ${m.id}`} className="input font-mono" value={m.timeLimitMinutes ?? ''} onChange={(e) => patchMs(m.id, { timeLimitMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
            </div>
          </div>
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end', gap: 6 }}>
        <div className="field"><label>Add Task / Milestone</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New milestone task..." /></div>
        <div className="field"><label>Due Date</label><input type="date" className="input font-mono" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
        <div className="field"><label>Schedule Time</label><input type="time" className="input font-mono" value={schedTime} onChange={(e) => setSchedTime(e.target.value)} /></div>
        <button type="button" className="btn btn-sm btn-primary" onClick={addMs}><Plus size={13} /> Add Milestone</button>
      </div>
    </div>
  );
};
