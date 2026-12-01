import React, { useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import type { DailyHabit, FrequencyCadence } from '../types';
import { FREQUENCY_OPTIONS } from '../services/supervisorState';
import { HabitInstrumentsRow } from './habits/HabitInstrumentsRow';

interface HabitsViewProps {
  habits: DailyHabit[];
  onChange: (next: DailyHabit[]) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({ habits, onChange }) => {
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [newTarget, setNewTarget] = useState(30);
  const [newUnit, setNewUnit] = useState('mins');
  const [newBlock, setNewBlock] = useState('');

  const updateValue = (id: string, value: number) =>
    onChange(habits.map((h) => (h.id === id ? { ...h, currentValue: Math.max(0, value) } : h)));
  const patchHabit = (id: string, patch: Partial<DailyHabit>) =>
    onChange(habits.map((h) => (h.id === id ? { ...h, ...patch } : h)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <HabitInstrumentsRow habits={habits} onUpdateValue={updateValue} />
      <div className="card">
        <div className="card-header"><h3 className="card-title">All Daily Non-Negotiables ({habits.length})</h3></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
          {habits.map((h) => {
            const pct = Math.min(100, Math.round((h.currentValue / Math.max(1, h.targetValue)) * 100));
            return (
              <div key={h.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong>{h.label}</strong>
                    {h.blockedTime && <span className="pill pill-crimson font-mono">BLOCKED {h.blockedTime}</span>}
                    <span className="pill font-mono">{h.frequency ?? 'daily'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="font-mono" style={{ fontSize: '0.82rem' }}>{h.currentValue}/{h.targetValue} {h.unit} ({pct}%)</span>
                    <button type="button" className="btn btn-sm" onClick={() => updateValue(h.id, h.currentValue + (h.targetValue >= 100 ? 30 : 1))}>+ Log</button>
                    <button type="button" className="btn btn-sm" aria-label={`Edit timing, frequency and limits for ${h.label}`} onClick={() => setEditingHabitId(editingHabitId === h.id ? null : h.id)}><SlidersHorizontal size={13} /></button>
                  </div>
                </div>
                <div className="progress-track"><div className="progress-fill emerald" style={{ width: `${pct}%` }} /></div>
                {editingHabitId === h.id && (
                  <div className="grid-4" style={{ marginTop: 6, paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}>
                    <div className="field"><label>Target Limit</label><input type="number" min={1} className="input font-mono" value={h.targetValue} onChange={(e) => patchHabit(h.id, { targetValue: Math.max(1, Number(e.target.value)) })} /></div>
                    <div className="field"><label>Max Cap</label><input type="number" min={1} className="input font-mono" value={h.maxLimit ?? ''} onChange={(e) => patchHabit(h.id, { maxLimit: e.target.value ? Number(e.target.value) : undefined })} /></div>
                    <div className="field">
                      <label>Frequency</label>
                      <select className="select" value={h.frequency ?? 'daily'} onChange={(e) => patchHabit(h.id, { frequency: e.target.value as FrequencyCadence })}>
                        {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                    <div className="field"><label>Blocked HH:MM</label><input type="time" className="input font-mono" value={h.blockedTime ?? ''} onChange={(e) => patchHabit(h.id, { blockedTime: e.target.value || undefined })} /></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (!newLabel.trim()) return; onChange([...habits, { id: `hab-${Date.now()}`, label: newLabel.trim(), category: 'custom', targetValue: newTarget, currentValue: 0, unit: newUnit.trim() || 'mins', blockedTime: newBlock || undefined }]); setNewLabel(''); }} className="grid-4" style={{ alignItems: 'end' }}>
          <div className="field"><label>Add Habit</label><input className="input" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="e.g., Rust Reading" /></div>
          <div className="field"><label>Target</label><input type="number" min={1} className="input font-mono" value={newTarget} onChange={(e) => setNewTarget(Number(e.target.value))} /></div>
          <div className="field"><label>Unit / Block</label><div style={{ display: 'flex', gap: 6 }}><input className="input" value={newUnit} onChange={(e) => setNewUnit(e.target.value)} /><input type="time" className="input font-mono" value={newBlock} onChange={(e) => setNewBlock(e.target.value)} /></div></div>
          <button type="submit" className="btn btn-primary"><Plus size={14} /> Add Habit</button>
        </form>
      </div>
    </div>
  );
};
