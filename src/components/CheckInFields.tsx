import React from 'react';
import type { AnchorProject, DailyHabit, WeeklyQuota } from '../types';

interface CheckInFieldsProps {
  projects: AnchorProject[];
  quotas: WeeklyQuota[];
  habits: DailyHabit[];
  onProjectsChange: (next: AnchorProject[]) => void;
  onQuotasChange: (next: WeeklyQuota[]) => void;
  onHabitsChange: (next: DailyHabit[]) => void;
}

export const CheckInFields: React.FC<CheckInFieldsProps> = ({
  projects, quotas, habits, onProjectsChange, onQuotasChange, onHabitsChange,
}) => (
  <>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="eyebrow">1. Anchor Projects Progress (%)</div>
      {projects.map((p) => (
        <div key={p.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
            <strong>{p.name}</strong>
            <span className="font-mono">{p.progressPct}%</span>
          </div>
          <input type="range" min={0} max={100} value={p.progressPct} style={{ width: '100%', accentColor: 'var(--accent-brass)' }} onChange={(e) => onProjectsChange(projects.map((x) => (x.id === p.id ? { ...x, progressPct: Number(e.target.value) } : x)))} />
        </div>
      ))}
    </div>
    {quotas.length > 0 && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="eyebrow">2. Weekly Publishing Quotas</div>
        <div className="grid-2">
          {quotas.map((q) => (
            <div key={q.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{q.label}</span>
              <input type="number" min={0} className="input font-mono" style={{ width: 72, padding: '5px 8px' }} value={q.completedThisWeek} onChange={(e) => onQuotasChange(quotas.map((x) => (x.id === q.id ? { ...x, completedThisWeek: Math.max(0, Number(e.target.value)) } : x)))} />
            </div>
          ))}
        </div>
      </div>
    )}
    {habits.length > 0 && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="eyebrow">3. Today&apos;s Non-Negotiable Habits</div>
        <div className="grid-2">
          {habits.map((h) => (
            <div key={h.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div style={{ fontSize: '0.8rem' }}>
                <strong>{h.label}</strong>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>Target: {h.targetValue} {h.unit}</div>
              </div>
              <input type="number" min={0} className="input font-mono" style={{ width: 78, padding: '5px 8px' }} value={h.currentValue} onChange={(e) => onHabitsChange(habits.map((x) => (x.id === h.id ? { ...x, currentValue: Math.max(0, Number(e.target.value)) } : x)))} />
            </div>
          ))}
        </div>
      </div>
    )}
  </>
);
