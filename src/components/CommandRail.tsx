import React, { useEffect, useState } from 'react';
import { Clock, Lock, CheckCircle2, Flame, AlertTriangle, SlidersHorizontal } from 'lucide-react';
import type { MilestoneItem, SupervisorState, TimeBlock } from '../types';
import { daysUntilDeadline } from '../services/supervisorState';
import { RailInlineEditors } from './rail/RailInlineEditors';

interface CommandRailProps {
  state: SupervisorState;
  onToggleTimeBlock: (id: string) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onUpdateTimeBlock?: (blockId: string, patch: Partial<TimeBlock>) => void;
  onUpdateMilestone?: (projectId: string, milestoneId: string, patch: Partial<MilestoneItem>) => void;
}

export const CommandRail: React.FC<CommandRailProps> = ({
  state, onToggleTimeBlock, onToggleMilestone, onUpdateTimeBlock, onUpdateMilestone,
}) => {
  const [clock, setClock] = useState(() => new Date());
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editingMilestoneKey, setEditingMilestoneKey] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const topMilestones = state.projects
    .flatMap((p) => p.milestones.filter((m) => !m.done).map((m) => ({ projectId: p.id, projectName: p.name, ...m })))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);
  const urgentDeadlines = [...state.projects].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 3);

  return (
    <section className="command-rail" aria-label="Daily Command Rail">
      <div className="rail-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-dial" style={{ width: 42, height: 42 }}><Clock size={19} /></div>
          <div>
            <div className="eyebrow">Daily Command Rail · {state.profile.timezone}{clock.getDay() === 6 ? ' · SATURDAY GOAL DAY' : ''}</div>
            <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
              {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginLeft: 10 }}>
                {clock.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
        <div className="dial-strip">
          {urgentDeadlines.map((proj) => {
            const d = daysUntilDeadline(proj.deadline, clock);
            return <div key={proj.id} className={`dial-chip ${d <= 16 ? 'urgent' : 'brass'}`}><div><div className="dial-value font-mono">{d >= 0 ? `${d}d` : 'DUE'}</div><div className="dial-label">{proj.name.split(' ')[0]} ({proj.deadline.slice(5)})</div></div></div>;
          })}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
        {topMilestones.map((m, idx) => (
          <div key={m.id} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', gap: 8, justifyContent: 'space-between' }}>
            <button type="button" onClick={() => onToggleMilestone(m.projectId, m.id)} style={{ textAlign: 'left', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', gap: 8, flex: 1, minWidth: 0 }}>
              <span className="pill pill-brass font-mono">M{idx + 1}</span>
              <div style={{ minWidth: 0 }}><div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{m.title}</div><div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{m.projectName} · {m.dueDate}</div></div>
            </button>
            {onUpdateMilestone && <button type="button" className="btn btn-sm" aria-label={`Edit timing and limits for ${m.title}`} onClick={() => setEditingMilestoneKey(editingMilestoneKey === `${m.projectId}:${m.id}` ? null : `${m.projectId}:${m.id}`)}><SlidersHorizontal size={12} /></button>}
          </div>
        ))}
      </div>
      <div>
        <div className="eyebrow" style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><Flame size={12} style={{ color: 'var(--accent-brass)' }} /> Today&apos;s Conductor Timeline</div>
        <div className="timeline-track">
          {state.timeBlocks.map((tb) => (
            <div key={tb.id} className={`timeline-slot ${tb.locked ? 'locked' : ''} ${tb.done ? 'done' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <button type="button" onClick={() => onToggleTimeBlock(tb.id)} style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="font-mono" style={{ fontSize: '0.74rem', fontWeight: 700 }}>{tb.start}–{tb.end}</span>
                  {tb.done ? <CheckCircle2 size={14} style={{ color: 'var(--accent-emerald)' }} /> : tb.locked ? <Lock size={13} style={{ color: 'var(--accent-brass)' }} /> : <AlertTriangle size={12} style={{ opacity: 0.35 }} />}
                </button>
                {onUpdateTimeBlock && <button type="button" className="btn btn-sm" style={{ padding: '2px 5px' }} aria-label={`Edit time block ${tb.title}`} onClick={() => setEditingBlockId(editingBlockId === tb.id ? null : tb.id)}><SlidersHorizontal size={11} /></button>}
              </div>
              <div style={{ fontSize: '0.81rem', fontWeight: 600 }}>{tb.title}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{tb.pillar}{tb.frequency ? ` · ${tb.frequency}` : ''}</div>
            </div>
          ))}
        </div>
      </div>
      <RailInlineEditors
        editingBlock={state.timeBlocks.find((tb) => tb.id === editingBlockId) ?? null}
        editingMilestone={topMilestones.find((m) => `${m.projectId}:${m.id}` === editingMilestoneKey) ?? null}
        onCloseBlock={() => setEditingBlockId(null)}
        onCloseMilestone={() => setEditingMilestoneKey(null)}
        onUpdateTimeBlock={onUpdateTimeBlock}
        onUpdateMilestone={onUpdateMilestone}
      />
    </section>
  );
};
