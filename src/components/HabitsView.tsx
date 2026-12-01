import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Dumbbell,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { DailyHabit, FrequencyCadence } from '../types';
import { formatTimerDuration, FREQUENCY_OPTIONS } from '../services/supervisorState';

interface HabitsViewProps {
  habits: DailyHabit[];
  onChange: (next: DailyHabit[]) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({ habits, onChange }) => {
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  const [newLabel, setNewLabel] = useState('');
  const [newTarget, setNewTarget] = useState(30);
  const [newUnit, setNewUnit] = useState('mins');
  const [newBlock, setNewBlock] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const updateHabit = (id: string, value: number) => {
    onChange(
      habits.map((h) =>
        h.id === id ? { ...h, currentValue: Math.max(0, value) } : h
      )
    );
  };

  const patchHabit = (id: string, patch: Partial<DailyHabit>) => {
    onChange(habits.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  };

  const skipHabit = habits.find((h) => h.id === 'hab-skips');
  const muscleHabit = habits.find((h) => h.id === 'hab-muscle');
  const violinHabit = habits.find((h) => h.id === 'hab-violin');

  const logTimerToViolin = () => {
    if (!violinHabit) return;
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    updateHabit(violinHabit.id, violinHabit.currentValue + mins);
    setTimerRunning(false);
    setElapsedSeconds(0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Dedicated Instrument Row: 600 Skips, 4 PM Muscle Block, 2h Violin Timer */}
      <div className="grid-3">
        {skipHabit && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <h3 className="card-title">
                <Activity size={17} style={{ color: 'var(--accent-brass)' }} /> 600 Skips (4 × 150)
              </h3>
              <span className="pill pill-brass font-mono">
                {skipHabit.currentValue}/{skipHabit.targetValue}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (skipHabit.currentValue / skipHabit.targetValue) * 100)}%`,
                }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {[1, 2, 3, 4].map((session) => {
                const done = skipHabit.currentValue >= session * 150;
                return (
                  <button
                    key={session}
                    type="button"
                    className={`btn btn-sm ${done ? 'btn-primary' : ''}`}
                    onClick={() => updateHabit(skipHabit.id, session * 150)}
                  >
                    #{session} · 150
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateHabit(skipHabit.id, skipHabit.currentValue + 50)}
              >
                +50 Skips
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateHabit(skipHabit.id, 0)}
              >
                Reset Today
              </button>
            </div>
          </div>
        )}

        {muscleHabit && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <h3 className="card-title">
                <Dumbbell size={17} style={{ color: 'var(--accent-crimson)' }} /> 4:00 PM Muscle Block
              </h3>
              <span className="pill pill-crimson font-mono">LOCKED 16:00</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {muscleHabit.notes}
            </p>
            <button
              type="button"
              className={`btn ${muscleHabit.currentValue >= 1 ? 'btn-primary' : ''}`}
              onClick={() =>
                updateHabit(muscleHabit.id, muscleHabit.currentValue >= 1 ? 0 : 1)
              }
            >
              <CheckCircle2 size={15} />
              {muscleHabit.currentValue >= 1
                ? '4:00 PM Workout Completed!'
                : 'Mark 4:00 PM Muscle Session Done'}
            </button>
          </div>
        )}

        {violinHabit && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <h3 className="card-title">
                <Music size={17} style={{ color: 'var(--accent-emerald)' }} /> Violin Practice (2h)
              </h3>
              <span className="pill pill-emerald font-mono">
                {violinHabit.currentValue}/{violinHabit.targetValue}m
              </span>
            </div>
            <div className="font-mono" style={{ fontSize: '1.8rem', fontWeight: 700, textAlign: 'center', padding: '4px 0' }}>
              {formatTimerDuration(elapsedSeconds)}
            </div>
            <div className="progress-track">
              <div
                className="progress-fill emerald"
                style={{
                  width: `${Math.min(100, (violinHabit.currentValue / violinHabit.targetValue) * 100)}%`,
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={logTimerToViolin}
                disabled={elapsedSeconds === 0}
              >
                <Clock size={14} /> Log Timer
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => updateHabit(violinHabit.id, violinHabit.currentValue + 30)}
              >
                +30m
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
              >
                <RotateCcw size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* All Daily Habits + Custom Creator */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Daily Non-Negotiables ({habits.length})</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {habits.map((h) => {
            const pct = Math.min(100, Math.round((h.currentValue / Math.max(1, h.targetValue)) * 100));
            return (
              <div
                key={h.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong>{h.label}</strong>
                    {h.blockedTime && (
                      <span className="pill pill-crimson font-mono">
                        BLOCKED {h.blockedTime}
                      </span>
                    )}
                    <span className="pill font-mono">{h.frequency ?? 'daily'}</span>
                    {h.maxLimit ? (
                      <span className="pill pill-cobalt font-mono">cap {h.maxLimit}</span>
                    ) : null}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="font-mono" style={{ fontSize: '0.84rem' }}>
                      {h.currentValue} / {h.targetValue} {h.unit} ({pct}%)
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        updateHabit(h.id, h.currentValue + (h.targetValue >= 100 ? 30 : 1))
                      }
                    >
                      + Log
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`Edit timing, frequency and limits for ${h.label}`}
                      onClick={() => setEditingHabitId(editingHabitId === h.id ? null : h.id)}
                    >
                      <SlidersHorizontal size={13} />
                    </button>
                  </div>
                </div>
                <div className="progress-track">
                  <div className="progress-fill emerald" style={{ width: `${pct}%` }} />
                </div>
                {editingHabitId === h.id && (
                  <div
                    className="grid-4"
                    style={{
                      marginTop: 8,
                      paddingTop: 10,
                      borderTop: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="field">
                      <label>Target Limit ({h.unit})</label>
                      <input
                        type="number"
                        min={1}
                        className="input font-mono"
                        value={h.targetValue}
                        onChange={(e) =>
                          patchHabit(h.id, { targetValue: Math.max(1, Number(e.target.value)) })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Max Cap (Optional)</label>
                      <input
                        type="number"
                        min={1}
                        className="input font-mono"
                        value={h.maxLimit ?? ''}
                        placeholder="No cap"
                        onChange={(e) =>
                          patchHabit(h.id, {
                            maxLimit: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Frequency</label>
                      <select
                        className="select"
                        value={h.frequency ?? 'daily'}
                        onChange={(e) =>
                          patchHabit(h.id, { frequency: e.target.value as FrequencyCadence })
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
                      <label>Timing (Blocked HH:MM)</label>
                      <input
                        type="time"
                        className="input font-mono"
                        value={h.blockedTime ?? ''}
                        onChange={(e) =>
                          patchHabit(h.id, { blockedTime: e.target.value || undefined })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newLabel.trim()) return;
            onChange([
              ...habits,
              {
                id: `hab-${Date.now()}`,
                label: newLabel.trim(),
                category: 'custom',
                targetValue: newTarget,
                currentValue: 0,
                unit: newUnit.trim() || 'mins',
                blockedTime: newBlock || undefined,
              },
            ]);
            setNewLabel('');
          }}
          className="grid-4"
          style={{ alignItems: 'end' }}
        >
          <div className="field">
            <label>Add Custom Daily Habit</label>
            <input
              className="input"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g., Rust Reading"
            />
          </div>
          <div className="field">
            <label>Daily Target</label>
            <input
              type="number"
              min={1}
              className="input font-mono"
              value={newTarget}
              onChange={(e) => setNewTarget(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Unit &amp; Optional Block</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="input"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="mins"
              />
              <input
                type="time"
                className="input font-mono"
                value={newBlock}
                onChange={(e) => setNewBlock(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={14} /> Add Habit
          </button>
        </form>
      </div>
    </div>
  );
};
