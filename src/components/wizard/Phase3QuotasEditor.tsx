import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { FrequencyCadence, WeeklyQuota } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';

interface Phase3QuotasEditorProps {
  quotas: WeeklyQuota[];
  onQuotas: (next: WeeklyQuota[]) => void;
}

const ITEM_STATUSES: WeeklyQuota['items'][number]['status'][] = ['planned', 'in-progress', 'shipped'];

export const Phase3QuotasEditor: React.FC<Phase3QuotasEditorProps> = ({ quotas, onQuotas }) => {
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState(2);
  const [unit, setUnit] = useState('items');
  const [freq, setFreq] = useState<FrequencyCadence>('weekly');
  const [schedTime, setSchedTime] = useState('');
  const [draftItem, setDraftItem] = useState<Record<string, string>>({});

  const patchQuota = (id: string, patch: Partial<WeeklyQuota>) =>
    onQuotas(quotas.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  const addQuota = () => {
    if (!label.trim()) return;
    onQuotas([...quotas, {
      id: `q-${Date.now()}`, label: label.trim(), targetPerWeek: Math.max(1, target),
      completedThisWeek: 0, unit: unit.trim() || 'items', frequency: freq,
      scheduledTime: schedTime || undefined, items: [],
    }]);
    setLabel(''); setSchedTime('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {quotas.map((q) => (
        <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="field" style={{ flex: '2 1 180px' }}><label>Quota Name</label><input className="input" aria-label={`Quota name ${q.id}`} value={q.label} onChange={(e) => patchQuota(q.id, { label: e.target.value })} /></div>
            <div className="field" style={{ flex: '1 1 90px' }}><label>Unit</label><input className="input" aria-label={`Quota unit ${q.id}`} value={q.unit} onChange={(e) => patchQuota(q.id, { unit: e.target.value })} /></div>
            <div className="field" style={{ flex: '1 1 90px' }}><label>Target / Wk</label><input type="number" min={1} aria-label={`Quota target ${q.id}`} className="input font-mono" value={q.targetPerWeek} onChange={(e) => patchQuota(q.id, { targetPerWeek: Math.max(1, Number(e.target.value) || 1) })} /></div>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onQuotas(quotas.filter((x) => x.id !== q.id))}><Trash2 size={13} /> Remove</button>
          </div>
          <div className="grid-4" style={{ gap: 8 }}>
            <div className="field"><label>Completed</label><input type="number" min={0} aria-label={`Quota completed ${q.id}`} className="input font-mono" value={q.completedThisWeek} onChange={(e) => patchQuota(q.id, { completedThisWeek: Math.max(0, Number(e.target.value) || 0) })} /></div>
            <div className="field"><label>Max Cap</label><input type="number" min={1} aria-label={`Quota cap ${q.id}`} className="input font-mono" value={q.maxCap ?? ''} onChange={(e) => patchQuota(q.id, { maxCap: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field">
              <label>Frequency</label>
              <select className="select" aria-label={`Quota freq ${q.id}`} value={q.frequency ?? 'weekly'} onChange={(e) => patchQuota(q.id, { frequency: e.target.value as FrequencyCadence })}>
                {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="field"><label>Scheduled Time</label><input type="time" aria-label={`Quota time ${q.id}`} className="input font-mono" value={q.scheduledTime ?? ''} onChange={(e) => patchQuota(q.id, { scheduledTime: e.target.value || undefined })} /></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border-hairline)' }}>
            <div className="eyebrow">Deliverable Items ({q.items.length})</div>
            {q.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input className="input" aria-label={`Quota item title ${item.id}`} value={item.title} onChange={(e) => patchQuota(q.id, { items: q.items.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x)) })} style={{ flex: 1 }} />
                <select className="select" aria-label={`Quota item status ${item.id}`} value={item.status} onChange={(e) => patchQuota(q.id, { items: q.items.map((x) => (x.id === item.id ? { ...x, status: e.target.value as typeof item.status } : x)) })} style={{ width: 130 }}>
                  {ITEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button type="button" className="btn btn-sm btn-danger" aria-label={`Remove deliverable ${item.title}`} onClick={() => patchQuota(q.id, { items: q.items.filter((x) => x.id !== item.id) })}><Trash2 size={12} /></button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 6 }}>
              <input className="input" placeholder="Add deliverable task..." value={draftItem[q.id] ?? ''} onChange={(e) => setDraftItem((d) => ({ ...d, [q.id]: e.target.value }))} />
              <button type="button" className="btn btn-sm btn-primary" onClick={() => { const t = (draftItem[q.id] ?? '').trim(); if (!t) return; patchQuota(q.id, { items: [...q.items, { id: `${q.id}-it-${Date.now()}`, title: t, status: 'planned' }] }); setDraftItem((d) => ({ ...d, [q.id]: '' })); }}><Plus size={12} /> Add Item</button>
            </div>
          </div>
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end', gap: 8 }}>
        <div className="field"><label>Quota Name</label><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g., Weekly Apps" /></div>
        <div className="grid-2" style={{ gap: 6 }}>
          <div className="field"><label>Target</label><input type="number" min={1} className="input font-mono" value={target} onChange={(e) => setTarget(Number(e.target.value))} /></div>
          <div className="field"><label>Unit</label><input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} /></div>
        </div>
        <div className="grid-2" style={{ gap: 6 }}>
          <div className="field"><label>Frequency</label><select className="select" value={freq} onChange={(e) => setFreq(e.target.value as FrequencyCadence)}>{FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          <div className="field"><label>Time</label><input type="time" className="input font-mono" value={schedTime} onChange={(e) => setSchedTime(e.target.value)} /></div>
        </div>
        <button type="button" className="btn btn-primary" onClick={addQuota}><Plus size={14} /> Add Quota</button>
      </div>
    </div>
  );
};
