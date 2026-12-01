import React, { useState } from 'react';
import { Plus, SlidersHorizontal, Target, Trash2 } from 'lucide-react';
import type { AnchorProject, FrequencyCadence, MilestoneItem } from '../../types';
import { daysUntilDeadline, FREQUENCY_OPTIONS } from '../../services/supervisorState';

interface GoalProjectCardProps {
  proj: AnchorProject;
  onPatchProject: (patch: Partial<AnchorProject>) => void;
  onToggleMilestone: (msId: string) => void;
  onPatchMilestone: (msId: string, patch: Partial<MilestoneItem>) => void;
  onDeleteMilestone: (msId: string) => void;
  onAddMilestone: (title: string) => void;
}

export const GoalProjectCard: React.FC<GoalProjectCardProps> = ({
  proj, onPatchProject, onToggleMilestone, onPatchMilestone, onDeleteMilestone, onAddMilestone,
}) => {
  const [editProj, setEditProj] = useState(false);
  const [editMsId, setEditMsId] = useState<string | null>(null);
  const [draftMs, setDraftMs] = useState('');
  const daysLeft = daysUntilDeadline(proj.deadline);

  return (
    <section className="card detail-single-card" aria-label={`${proj.name} Detail Card`}>
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">Due {proj.deadline} ({daysLeft}d left) · {proj.category.toUpperCase()} · {proj.frequency ?? 'daily'}{proj.dailyTimeLimitMinutes ? ` · max ${proj.dailyTimeLimitMinutes}m/day` : ''}</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}><Target size={18} style={{ color: 'var(--accent-brass)' }} /> {proj.name}</h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{proj.currentMetricLabel}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="pill pill-brass font-mono">{proj.progressPct}%</span>
          <button type="button" className="btn btn-sm" onClick={() => setEditProj((v) => !v)}><SlidersHorizontal size={13} /> Timing &amp; Limits</button>
        </div>
      </div>

      {editProj && (
        <div className="grid-4" style={{ padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-strong)' }}>
          <div className="field"><label>Deadline</label><input type="date" className="input font-mono" value={proj.deadline} onChange={(e) => onPatchProject({ deadline: e.target.value })} /></div>
          <div className="field"><label>Frequency</label><select className="select" value={proj.frequency ?? 'daily'} onChange={(e) => onPatchProject({ frequency: e.target.value as FrequencyCadence })}>{FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          <div className="field"><label>Daily Limit (m)</label><input type="number" min={10} className="input font-mono" value={proj.dailyTimeLimitMinutes ?? ''} onChange={(e) => onPatchProject({ dailyTimeLimitMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
          <div className="field"><label>Target Limit</label><input type="number" min={1} className="input font-mono" value={proj.targetLimit ?? ''} onChange={(e) => onPatchProject({ targetLimit: e.target.value ? Number(e.target.value) : undefined })} /></div>
        </div>
      )}

      <div className="progress-track"><div className="progress-fill" style={{ width: `${proj.progressPct}%` }} /></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {proj.milestones.map((m) => (
          <div key={m.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', gap: 8, cursor: 'pointer', flex: 1 }}>
                <input type="checkbox" checked={m.done} onChange={() => onToggleMilestone(m.id)} />
                <span style={{ fontWeight: 600, fontSize: '0.86rem', textDecoration: m.done ? 'line-through' : 'none' }}>{m.title}</span>
              </label>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <span className="pill font-mono">{m.dueDate}{m.scheduledTime ? ` @ ${m.scheduledTime}` : ''}</span>
                {m.timeLimitMinutes && <span className="pill pill-brass font-mono">{m.timeLimitMinutes}m</span>}
                <button type="button" className="btn btn-sm" aria-label={`Edit ${m.title}`} onClick={() => setEditMsId(editMsId === m.id ? null : m.id)}><SlidersHorizontal size={12} /></button>
                <button type="button" className="btn btn-sm btn-danger" aria-label={`Delete ${m.title}`} onClick={() => onDeleteMilestone(m.id)}><Trash2 size={12} /></button>
              </div>
            </div>
            {editMsId === m.id && (
              <div className="grid-4" style={{ paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}>
                <div className="field"><label>Due Date</label><input type="date" className="input font-mono" value={m.dueDate} onChange={(e) => onPatchMilestone(m.id, { dueDate: e.target.value })} /></div>
                <div className="field"><label>Manual Time</label><input type="time" className="input font-mono" value={m.scheduledTime ?? ''} onChange={(e) => onPatchMilestone(m.id, { scheduledTime: e.target.value || undefined })} /></div>
                <div className="field"><label>Frequency</label><select className="select" value={m.frequency ?? 'once'} onChange={(e) => onPatchMilestone(m.id, { frequency: e.target.value as FrequencyCadence })}>{FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
                <div className="field"><label>Limit (m)</label><input type="number" min={5} className="input font-mono" value={m.timeLimitMinutes ?? ''} onChange={(e) => onPatchMilestone(m.id, { timeLimitMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input className="input" value={draftMs} onChange={(e) => setDraftMs(e.target.value)} placeholder="Add new milestone..." />
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { if (!draftMs.trim()) return; onAddMilestone(draftMs); setDraftMs(''); }}><Plus size={14} /> Add</button>
      </div>
    </section>
  );
};
