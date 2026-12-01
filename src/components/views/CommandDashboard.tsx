import React from 'react';
import { Mail } from 'lucide-react';
import type { ScreenKey, SupervisorState } from '../../types';

interface CommandDashboardProps {
  state: SupervisorState;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onIncrementQuota: (quotaId: string) => void;
  onNavigate: (screen: ScreenKey) => void;
}

export const CommandDashboard: React.FC<CommandDashboardProps> = ({
  state, onToggleMilestone, onIncrementQuota, onNavigate,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div className="grid-3">
      {state.projects.map((proj) => (
        <div key={proj.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div><div className="eyebrow">Due {proj.deadline}</div><h3 style={{ fontSize: '1rem', marginTop: 2 }}>{proj.name}</h3></div>
            <span className="pill pill-brass font-mono">{proj.progressPct}%</span>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${proj.progressPct}%` }} /></div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{proj.currentMetricLabel}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {proj.milestones.slice(0, 3).map((m) => (
              <label key={m.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.8rem', cursor: 'pointer', textDecoration: m.done ? 'line-through' : 'none', opacity: m.done ? 0.6 : 1 }}>
                <input type="checkbox" checked={m.done} onChange={() => onToggleMilestone(proj.id, m.id)} />
                <span>{m.title}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
    <div className="grid-2">
      {state.profile.customWidgets.showWeeklyQuotas && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}><h3 className="card-title">Weekly Publishing Quotas</h3><button type="button" className="btn btn-sm" onClick={() => onNavigate('goals')}>Manage</button></div>
          {state.weeklyQuotas.map((q) => (
            <div key={q.id} style={{ padding: 11, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><strong>{q.label}</strong><div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{q.completedThisWeek} / {q.targetPerWeek} {q.unit}</div></div>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onIncrementQuota(q.id)}>+1 Shipped</button>
            </div>
          ))}
        </div>
      )}
      {state.profile.customWidgets.showGmailDigest && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}><h3 className="card-title"><Mail size={16} style={{ color: 'var(--accent-cobalt)' }} /> Important Gmail Digest</h3><button type="button" className="btn btn-sm" onClick={() => onNavigate('inbox')}>Open All ({state.gmailDigest.length})</button></div>
          {state.gmailDigest.slice(0, 3).map((mail) => (
            <div key={mail.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', opacity: mail.handled ? 0.55 : 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong style={{ fontSize: '0.84rem' }}>{mail.subject}</strong><span className={`pill ${mail.priority === 'urgent' ? 'pill-crimson' : 'pill-cobalt'}`}>{mail.pillarTag}</span></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{mail.actionRequired}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);
