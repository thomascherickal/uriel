import React, { useEffect, useState } from 'react';
import { Clock, Lock, CheckCircle2, Flame, AlertTriangle, SlidersHorizontal, X } from 'lucide-react';
import type { FrequencyCadence, MilestoneItem, SupervisorState, TimeBlock } from '../types';
import { daysUntilDeadline, FREQUENCY_OPTIONS } from '../services/supervisorState';

interface CommandRailProps {
  state: SupervisorState;
  onToggleTimeBlock: (id: string) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onUpdateTimeBlock?: (
    blockId: string,
    patch: Partial<Pick<TimeBlock, 'start' | 'end' | 'title' | 'pillar' | 'frequency' | 'maxDurationMinutes' | 'locked'>>
  ) => void;
  onUpdateMilestone?: (
    projectId: string,
    milestoneId: string,
    patch: Partial<Pick<MilestoneItem, 'title' | 'dueDate' | 'scheduledTime' | 'frequency' | 'timeLimitMinutes' | 'priority'>>
  ) => void;
}

export const CommandRail: React.FC<CommandRailProps> = ({
  state,
  onToggleTimeBlock,
  onToggleMilestone,
  onUpdateTimeBlock,
  onUpdateMilestone,
}) => {
  const [clock, setClock] = useState(() => new Date());
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editingMilestoneKey, setEditingMilestoneKey] = useState<string | null>(null);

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
  const editingBlock = state.timeBlocks.find((tb) => tb.id === editingBlockId) ?? null;
  const editingMs = topMilestones.find((m) => `${m.projectId}:${m.id}` === editingMilestoneKey) ?? null;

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
            const d = daysUntilDeadline(proj.deadline, clock);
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
        {topMilestones.map((m, idx) => {
          const msKey = `${m.projectId}:${m.id}`;
          return (
            <div
              key={m.id}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}
            >
              <button
                type="button"
                onClick={() => onToggleMilestone(m.projectId, m.id)}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <span className="pill pill-brass font-mono" style={{ flexShrink: 0 }}>
                  M{idx + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, lineHeight: 1.3 }}>{m.title}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                    {m.projectName} · <span className="font-mono">{m.dueDate}</span>
                    {m.scheduledTime ? ` @ ${m.scheduledTime}` : ''}
                    {m.frequency ? ` · ${m.frequency}` : ''}
                    {m.timeLimitMinutes ? ` · max ${m.timeLimitMinutes}m` : ''}
                  </div>
                </div>
              </button>
              {onUpdateMilestone && (
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label={`Edit timing and limits for ${m.title}`}
                  onClick={() =>
                    setEditingMilestoneKey(editingMilestoneKey === msKey ? null : msKey)
                  }
                >
                  <SlidersHorizontal size={12} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Inline Milestone Timing / Frequency / Limit Editor */}
      {editingMs && onUpdateMilestone && (
        <div
          style={{
            padding: 12,
            borderRadius: 10,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">Edit Milestone Timing, Frequency &amp; Limit — {editingMs.title}</span>
            <button type="button" className="btn btn-sm" onClick={() => setEditingMilestoneKey(null)}>
              <X size={13} /> Done
            </button>
          </div>
          <div className="grid-4">
            <div className="field">
              <label>Due Date</label>
              <input
                type="date"
                className="input font-mono"
                value={editingMs.dueDate}
                onChange={(e) =>
                  onUpdateMilestone(editingMs.projectId, editingMs.id, { dueDate: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Scheduled Time</label>
              <input
                type="time"
                className="input font-mono"
                value={editingMs.scheduledTime ?? ''}
                onChange={(e) =>
                  onUpdateMilestone(editingMs.projectId, editingMs.id, {
                    scheduledTime: e.target.value || undefined,
                  })
                }
              />
            </div>
            <div className="field">
              <label>Frequency</label>
              <select
                className="select"
                value={editingMs.frequency ?? 'once'}
                onChange={(e) =>
                  onUpdateMilestone(editingMs.projectId, editingMs.id, {
                    frequency: e.target.value as FrequencyCadence,
                  })
                }
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Time Limit (mins)</label>
              <input
                type="number"
                min={5}
                className="input font-mono"
                value={editingMs.timeLimitMinutes ?? ''}
                placeholder="e.g. 90"
                onChange={(e) =>
                  onUpdateMilestone(editingMs.projectId, editingMs.id, {
                    timeLimitMinutes: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Time-Block Rail */}
      <div>
        <div className="eyebrow" style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Flame size={12} style={{ color: 'var(--accent-brass)' }} /> Today&apos;s Conductor Timeline (Click to check off · Use slider icon to edit timing, frequency &amp; limits)
        </div>
        <div className="timeline-track">
          {state.timeBlocks.map((tb) => (
            <div
              key={tb.id}
              className={`timeline-slot ${tb.locked ? 'locked' : ''} ${tb.done ? 'done' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => onToggleTimeBlock(tb.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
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
                </button>
                {onUpdateTimeBlock && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 5px' }}
                    aria-label={`Edit time block ${tb.title}`}
                    onClick={() => setEditingBlockId(editingBlockId === tb.id ? null : tb.id)}
                  >
                    <SlidersHorizontal size={11} />
                  </button>
                )}
              </div>
              <div style={{ fontSize: '0.81rem', fontWeight: 600, lineHeight: 1.25 }}>{tb.title}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>
                {tb.pillar}
                {tb.frequency ? ` · ${tb.frequency}` : ''}
                {tb.maxDurationMinutes ? ` · max ${tb.maxDurationMinutes}m` : ''}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inline Time Block Editor */}
      {editingBlock && onUpdateTimeBlock && (
        <div
          style={{
            padding: 12,
            borderRadius: 10,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">Edit Time Block — {editingBlock.title}</span>
            <button type="button" className="btn btn-sm" onClick={() => setEditingBlockId(null)}>
              <X size={13} /> Done
            </button>
          </div>
          <div className="grid-4">
            <div className="field">
              <label>Start Time</label>
              <input
                type="time"
                className="input font-mono"
                value={editingBlock.start}
                onChange={(e) => onUpdateTimeBlock(editingBlock.id, { start: e.target.value })}
              />
            </div>
            <div className="field">
              <label>End Time</label>
              <input
                type="time"
                className="input font-mono"
                value={editingBlock.end}
                onChange={(e) => onUpdateTimeBlock(editingBlock.id, { end: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Frequency</label>
              <select
                className="select"
                value={editingBlock.frequency ?? 'daily'}
                onChange={(e) =>
                  onUpdateTimeBlock(editingBlock.id, {
                    frequency: e.target.value as FrequencyCadence,
                  })
                }
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Duration Limit (mins)</label>
              <input
                type="number"
                min={5}
                className="input font-mono"
                value={editingBlock.maxDurationMinutes ?? ''}
                placeholder="e.g. 45"
                onChange={(e) =>
                  onUpdateTimeBlock(editingBlock.id, {
                    maxDurationMinutes: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
              />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(editingBlock.locked)}
              onChange={(e) => onUpdateTimeBlock(editingBlock.id, { locked: e.target.checked })}
            />
            Lock this time block as non-negotiable
          </label>
        </div>
      )}
    </section>
  );
};
