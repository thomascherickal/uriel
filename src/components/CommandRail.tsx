import React, { useEffect, useState } from 'react';
import { Clock, Lock, CheckCircle2, Flame, AlertTriangle } from 'lucide-react';
import type { SupervisorState } from '../types';

interface CommandRailProps {
  state: SupervisorState;
  onToggleTimeBlock: (id: string) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(`${dateStr}T23:59:59`);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export const CommandRail: React.FC<CommandRailProps> = ({
  state,
  onToggleTimeBlock,
  onToggleMilestone,
}) => {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const topMilestones = state.projects
    .flatMap((p) =>
      p.milestones
        .filter((m) => !m.done)
        .map((m) => ({ projectId: p.id, projectName: p.name, ...m }))
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  const urgentDeadlines = [...state.projects]
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3);

  const isSaturday = clock.getDay() === 6;

  return (
    <section className="command-rail" aria-label="Daily Command Rail">
      <div className="rail-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="brand-dial" style={{ width: 44, height: 44 }}>
            <Clock size={20} />
          </div>
          <div>
            <div className="eyebrow">
              Daily Command Rail · {state.profile.timezone}
              {isSaturday ? ' · SATURDAY GOAL-SETTING DAY' : ''}
            </div>
            <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginLeft: 10 }}>
                {clock.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        <div className="dial-strip">
          {urgentDeadlines.map((proj) => {
            const d = daysUntil(proj.deadline);
            const isCritical = d <= 16;
            return (
              <div key={proj.id} className={`dial-chip ${isCritical ? 'urgent' : 'brass'}`}>
                <div>
                  <div className="dial-value font-mono">{d >= 0 ? `${d}d` : 'DUE'}</div>
                  <div className="dial-label">{proj.name.split(' ')[0]} ({proj.deadline.slice(5)})</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 3 Daily Milestones Pinned */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
        {topMilestones.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onToggleMilestone(m.projectId, m.id)}
            style={{
              textAlign: 'left',
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              cursor: 'pointer',
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
            }}
          >
            <span className="pill pill-brass font-mono" style={{ flexShrink: 0 }}>
              M{idx + 1}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 600, lineHeight: 1.3 }}>{m.title}</div>
              <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                {m.projectName} · Due <span className="font-mono">{m.dueDate}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Horizontal Time-Block Rail */}
      <div>
        <div className="eyebrow" style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Flame size={12} style={{ color: 'var(--accent-brass)' }} /> Today&apos;s Conductor Timeline (Click block to check off · Locked blocks protected)
        </div>
        <div className="timeline-track">
          {state.timeBlocks.map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => onToggleTimeBlock(tb.id)}
              className={`timeline-slot ${tb.locked ? 'locked' : ''} ${tb.done ? 'done' : ''}`}
              style={{ textAlign: 'left' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', fontWeight: 700 }}>
                  {tb.start}–{tb.end}
                </span>
                {tb.done ? (
                  <CheckCircle2 size={14} style={{ color: 'var(--accent-emerald)' }} />
                ) : tb.locked ? (
                  <Lock size={13} style={{ color: 'var(--accent-brass)' }} />
                ) : (
                  <AlertTriangle size={12} style={{ opacity: 0.35 }} />
                )}
              </div>
              <div style={{ fontSize: '0.81rem', fontWeight: 600, lineHeight: 1.25 }}>{tb.title}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{tb.pillar}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
