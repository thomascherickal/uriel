import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ScreenKey, SupervisorState } from '../../types';
import {
  removeQuickAction, removeRoleKpi, resolveWorkspaceCustomization, upsertQuickAction, upsertRoleKpi,
} from '../../services/customization';

interface KpiAndActionsEditorProps {
  state: SupervisorState;
  onChangeState: (next: SupervisorState) => void;
}

const TARGET_SCREENS: ScreenKey[] = ['focus', 'goals', 'habits', 'saturday', 'inbox', 'command', 'scheduler'];

export const KpiAndActionsEditor: React.FC<KpiAndActionsEditorProps> = ({ state, onChangeState }) => {
  const custom = resolveWorkspaceCustomization(state);
  const [newKpiLabel, setNewKpiLabel] = useState('');
  const [newKpiTarget, setNewKpiTarget] = useState('5');
  const [newKpiUnit, setNewKpiUnit] = useState('items/wk');
  const [newQaLabel, setNewQaLabel] = useState('');
  const [newQaPrompt, setNewQaPrompt] = useState('');

  const addKpi = () => {
    if (!newKpiLabel.trim()) return;
    onChangeState(upsertRoleKpi(state, { id: `kpi-${Date.now()}`, label: newKpiLabel.trim(), value: '0', target: newKpiTarget.trim() || '1', unit: newKpiUnit.trim() || 'units' }));
    setNewKpiLabel('');
  };

  const addQa = () => {
    if (!newQaLabel.trim()) return;
    onChangeState(upsertQuickAction(state, { id: `qa-${Date.now()}`, label: newQaLabel.trim(), targetScreen: 'focus', prompt: newQaPrompt.trim() || newQaLabel.trim() }));
    setNewQaLabel(''); setNewQaPrompt('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="eyebrow">Role-Tailored KPIs ({custom.roleKpis.length})</div>
        {custom.roleKpis.map((kpi) => (
          <div key={kpi.id} className="grid-4" style={{ alignItems: 'center', gap: 6 }}>
            <input className="input" aria-label={`KPI label ${kpi.id}`} value={kpi.label} onChange={(e) => onChangeState(upsertRoleKpi(state, { ...kpi, label: e.target.value }))} />
            <input className="input font-mono" aria-label={`KPI value ${kpi.id}`} value={kpi.value} onChange={(e) => onChangeState(upsertRoleKpi(state, { ...kpi, value: e.target.value }))} />
            <input className="input font-mono" aria-label={`KPI target ${kpi.id}`} value={kpi.target} onChange={(e) => onChangeState(upsertRoleKpi(state, { ...kpi, target: e.target.value }))} />
            <div style={{ display: 'flex', gap: 4 }}>
              <input className="input" aria-label={`KPI unit ${kpi.id}`} value={kpi.unit} onChange={(e) => onChangeState(upsertRoleKpi(state, { ...kpi, unit: e.target.value }))} />
              <button type="button" className="btn btn-sm" aria-label={`Remove KPI ${kpi.label}`} onClick={() => onChangeState(removeRoleKpi(state, kpi.id))}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
        <div className="grid-4" style={{ alignItems: 'center', gap: 6 }}>
          <input className="input" placeholder="New KPI label..." value={newKpiLabel} onChange={(e) => setNewKpiLabel(e.target.value)} />
          <input className="input font-mono" placeholder="Target" value={newKpiTarget} onChange={(e) => setNewKpiTarget(e.target.value)} />
          <input className="input" placeholder="Unit" value={newKpiUnit} onChange={(e) => setNewKpiUnit(e.target.value)} />
          <button type="button" className="btn btn-sm btn-primary" onClick={addKpi}><Plus size={13} /> Add KPI</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="eyebrow">Role Quick Actions ({custom.quickActions.length})</div>
        {custom.quickActions.map((qa) => (
          <div key={qa.id} className="grid-3" style={{ alignItems: 'center', gap: 6 }}>
            <input className="input" aria-label={`Quick action label ${qa.id}`} value={qa.label} onChange={(e) => onChangeState(upsertQuickAction(state, { ...qa, label: e.target.value }))} />
            <select className="input" aria-label={`Quick action screen ${qa.id}`} value={qa.targetScreen} onChange={(e) => onChangeState(upsertQuickAction(state, { ...qa, targetScreen: e.target.value as ScreenKey }))}>
              {TARGET_SCREENS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div style={{ display: 'flex', gap: 4 }}>
              <input className="input" aria-label={`Quick action prompt ${qa.id}`} value={qa.prompt} onChange={(e) => onChangeState(upsertQuickAction(state, { ...qa, prompt: e.target.value }))} />
              <button type="button" className="btn btn-sm" aria-label={`Remove quick action ${qa.label}`} onClick={() => onChangeState(removeQuickAction(state, qa.id))}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
        <div className="grid-3" style={{ alignItems: 'center', gap: 6 }}>
          <input className="input" placeholder="New quick action label..." value={newQaLabel} onChange={(e) => setNewQaLabel(e.target.value)} />
          <input className="input" placeholder="AI prompt on click..." value={newQaPrompt} onChange={(e) => setNewQaPrompt(e.target.value)} />
          <button type="button" className="btn btn-sm btn-primary" onClick={addQa}><Plus size={13} /> Add Action</button>
        </div>
      </div>
    </div>
  );
};
