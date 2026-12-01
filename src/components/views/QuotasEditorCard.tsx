import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { FrequencyCadence, WeeklyQuota } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';

interface QuotasEditorCardProps {
  quotas: WeeklyQuota[];
  onIncrement: (id: string) => void;
  onPatch: (id: string, patch: Partial<WeeklyQuota>) => void;
}

export const QuotasEditorCard: React.FC<QuotasEditorCardProps> = ({ quotas, onIncrement, onPatch }) => {
  const [editId, setEditId] = useState<string | null>(null);
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ fontSize: '1.15rem' }}>Recurring Quotas — Timing, Frequency &amp; Limits</h2>
      {quotas.map((q) => (
        <div key={q.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <strong>{q.label}</strong>
              <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                {q.completedThisWeek}/{q.targetPerWeek} {q.unit} · {q.frequency ?? 'weekly'}{q.scheduledTime ? ` @ ${q.scheduledTime}` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onIncrement(q.id)}>+1 Shipped</button>
              <button type="button" className="btn btn-sm" onClick={() => setEditId(editId === q.id ? null : q.id)}><SlidersHorizontal size={13} /></button>
            </div>
          </div>
          {editId === q.id && (
            <div className="grid-4" style={{ paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}>
              <div className="field"><label>Target Limit</label><input type="number" min={1} className="input font-mono" value={q.targetPerWeek} onChange={(e) => onPatch(q.id, { targetPerWeek: Math.max(1, Number(e.target.value)) })} /></div>
              <div className="field"><label>Max Cap</label><input type="number" min={1} className="input font-mono" value={q.maxCap ?? ''} onChange={(e) => onPatch(q.id, { maxCap: e.target.value ? Number(e.target.value) : undefined })} /></div>
              <div className="field"><label>Frequency</label><select className="select" value={q.frequency ?? 'weekly'} onChange={(e) => onPatch(q.id, { frequency: e.target.value as FrequencyCadence })}>{FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
              <div className="field"><label>Time</label><input type="time" className="input font-mono" value={q.scheduledTime ?? ''} onChange={(e) => onPatch(q.id, { scheduledTime: e.target.value || undefined })} /></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
