import React, { useState } from 'react';
import type { AnchorProject, DailyHabit, WeeklyQuota } from '../../types';

interface PhaseGoalsQuotasHabitsProps {
  step: 1 | 2 | 3;
  projects: AnchorProject[];
  quotas: WeeklyQuota[];
  habits: DailyHabit[];
  onProjects: (next: AnchorProject[]) => void;
  onQuotas: (next: WeeklyQuota[]) => void;
  onHabits: (next: DailyHabit[]) => void;
}

export const PhaseGoalsQuotasHabits: React.FC<PhaseGoalsQuotasHabitsProps> = ({
  step, projects, quotas, habits, onProjects, onQuotas, onHabits,
}) => {
  const [projName, setProjName] = useState('');
  const [projDue, setProjDue] = useState('2026-12-31');
  const [quotaLabel, setQuotaLabel] = useState('');
  const [quotaTarget, setQuotaTarget] = useState(2);
  const [habitLabel, setHabitLabel] = useState('');
  const [habitTarget, setHabitTarget] = useState(60);
  const [habitUnit, setHabitUnit] = useState('mins');

  if (step === 1) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {projects.map((p) => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
            <div><strong>{p.name}</strong><div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>Due {p.deadline} · {p.milestones.length} milestones</div></div>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onProjects(projects.filter((x) => x.id !== p.id))}>Remove</button>
          </div>
        ))}
        <div className="grid-3" style={{ alignItems: 'end' }}>
          <div className="field"><label>Add Anchor Project</label><input className="input" value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project name..." /></div>
          <div className="field"><label>Hard Deadline</label><input type="date" className="input font-mono" value={projDue} onChange={(e) => setProjDue(e.target.value)} /></div>
          <button type="button" className="btn btn-primary" onClick={() => { if (!projName.trim()) return; onProjects([...projects, { id: `proj-${Date.now()}`, name: projName.trim(), category: 'custom', deadline: projDue, progressPct: 0, currentMetricLabel: 'New project', statusNote: 'Configured in setup.', milestones: [{ id: `ms-${Date.now()}`, title: `First milestone for ${projName.trim()}`, dueDate: projDue, done: false, priority: 'high' }] }]); setProjName(''); }}>+ Add Project</button>
        </div>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {quotas.map((q) => (
          <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
            <div><strong>{q.label}</strong><div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>Target: {q.targetPerWeek} {q.unit}/wk</div></div>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onQuotas(quotas.filter((x) => x.id !== q.id))}>Remove</button>
          </div>
        ))}
        <div className="grid-3" style={{ alignItems: 'end' }}>
          <div className="field"><label>Quota Name</label><input className="input" value={quotaLabel} onChange={(e) => setQuotaLabel(e.target.value)} placeholder="e.g., Weekly Apps" /></div>
          <div className="field"><label>Weekly Target</label><input type="number" min={1} className="input font-mono" value={quotaTarget} onChange={(e) => setQuotaTarget(Number(e.target.value))} /></div>
          <button type="button" className="btn btn-primary" onClick={() => { if (!quotaLabel.trim()) return; onQuotas([...quotas, { id: `q-${Date.now()}`, label: quotaLabel.trim(), targetPerWeek: quotaTarget, completedThisWeek: 0, unit: 'items', items: [] }]); setQuotaLabel(''); }}>+ Add Quota</button>
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {habits.map((h) => (
        <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div><strong>{h.label}</strong><div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>{h.targetValue} {h.unit}{h.blockedTime ? ` · BLOCKED ${h.blockedTime}` : ''}</div></div>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => onHabits(habits.filter((x) => x.id !== h.id))}>Remove</button>
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end' }}>
        <div className="field"><label>Habit Name</label><input className="input" value={habitLabel} onChange={(e) => setHabitLabel(e.target.value)} placeholder="e.g., Violin" /></div>
        <div className="field"><label>Target</label><input type="number" min={1} className="input font-mono" value={habitTarget} onChange={(e) => setHabitTarget(Number(e.target.value))} /></div>
        <div className="field"><label>Unit</label><input className="input" value={habitUnit} onChange={(e) => setHabitUnit(e.target.value)} /></div>
        <button type="button" className="btn btn-primary" onClick={() => { if (!habitLabel.trim()) return; onHabits([...habits, { id: `hab-${Date.now()}`, label: habitLabel.trim(), category: 'custom', targetValue: habitTarget, currentValue: 0, unit: habitUnit || 'mins' }]); setHabitLabel(''); }}>+ Add Habit</button>
      </div>
    </div>
  );
};
