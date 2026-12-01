import React, { useState } from 'react';
import { AlarmClock, CheckCircle2, Clock } from 'lucide-react';
import type { AnchorProject, DailyHabit, WeeklyQuota } from '../types';

interface DailyCheckInModalProps {
  scheduledTime: string;
  snoozeMinutes: number;
  projects: AnchorProject[];
  quotas: WeeklyQuota[];
  habits: DailyHabit[];
  onComplete: (payload: {
    projects: AnchorProject[];
    quotas: WeeklyQuota[];
    habits: DailyHabit[];
    summary: string;
    goalsUpdatedCount: number;
  }) => void;
  onSnooze: () => void;
  onDismiss: () => void;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  scheduledTime,
  snoozeMinutes,
  projects,
  quotas,
  habits,
  onComplete,
  onSnooze,
  onDismiss,
}) => {
  const [draftProjects, setDraftProjects] = useState<AnchorProject[]>(projects);
  const [draftQuotas, setDraftQuotas] = useState<WeeklyQuota[]>(quotas);
  const [draftHabits, setDraftHabits] = useState<DailyHabit[]>(habits);
  const [summary, setSummary] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goalsUpdatedCount =
      draftProjects.length + draftQuotas.length + draftHabits.length;
    onComplete({
      projects: draftProjects,
      quotas: draftQuotas,
      habits: draftHabits,
      summary,
      goalsUpdatedCount,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="daily-checkin-title">
      <form
        onSubmit={handleSubmit}
        className="modal-panel"
        style={{ width: 'min(680px, 100%)', display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-dial">
              <AlarmClock size={18} />
            </div>
            <div>
              <div className="eyebrow">Scheduled Daily Run · {scheduledTime}</div>
              <h2 id="daily-checkin-title" style={{ fontSize: '1.2rem' }}>
                Daily Goal Progress Check-In
              </h2>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onSnooze}>
            <Clock size={14} /> Snooze {snoozeMinutes}m
          </button>
        </div>

        {/* Anchor Projects Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">1. Anchor Projects Progress (%)</div>
          {draftProjects.map((p) => (
            <div
              key={p.id}
              style={{
                padding: 10,
                borderRadius: 10,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                <strong>{p.name}</strong>
                <span className="font-mono">{p.progressPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={p.progressPct}
                onChange={(e) =>
                  setDraftProjects((prev) =>
                    prev.map((item) =>
                      item.id === p.id ? { ...item, progressPct: Number(e.target.value) } : item
                    )
                  )
                }
                style={{ width: '100%', accentColor: 'var(--accent-brass)' }}
              />
            </div>
          ))}
        </div>

        {/* Weekly Quotas */}
        {draftQuotas.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">2. Weekly Publishing Quotas</div>
            <div className="grid-2">
              {draftQuotas.map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{q.label}</span>
                  <input
                    type="number"
                    min={0}
                    className="input font-mono"
                    style={{ width: 72, padding: '5px 8px' }}
                    value={q.completedThisWeek}
                    onChange={(e) =>
                      setDraftQuotas((prev) =>
                        prev.map((item) =>
                          item.id === q.id
                            ? { ...item, completedThisWeek: Math.max(0, Number(e.target.value)) }
                            : item
                        )
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Daily Habits */}
        {draftHabits.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">3. Today&apos;s Non-Negotiable Habits</div>
            <div className="grid-2">
              {draftHabits.map((h) => (
                <div
                  key={h.id}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: '0.8rem' }}>
                    <strong>{h.label}</strong>
                    <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
                      Target: {h.targetValue} {h.unit}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    className="input font-mono"
                    style={{ width: 78, padding: '5px 8px' }}
                    value={h.currentValue}
                    onChange={(e) =>
                      setDraftHabits((prev) =>
                        prev.map((item) =>
                          item.id === h.id
                            ? { ...item, currentValue: Math.max(0, Number(e.target.value)) }
                            : item
                        )
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="checkin-summary">Daily Progress Note</label>
          <textarea
            id="checkin-summary"
            className="textarea"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Key progress achieved today and #1 focus for tomorrow morning..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn" onClick={onDismiss}>
            Close
          </button>
          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={15} /> Save Today&apos;s Goal Progress
          </button>
        </div>
      </form>
    </div>
  );
};
