import React, { useMemo, useState } from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { applyPresetCustomization, resetCustomizationToRoleDefaults, ROLE_PRESETS } from '../../data/presets';
import { resolveWorkspaceCustomization } from '../../services/customization';
import { ThemeAndLabelsEditor } from './ThemeAndLabelsEditor';
import { KpiAndActionsEditor } from './KpiAndActionsEditor';
import { AiPillarsModulesEditor } from './AiPillarsModulesEditor';

interface CustomizationStudioProps {
  state: SupervisorState;
  onChangeState: (next: SupervisorState) => void;
}

type StudioTab = 'appearance' | 'kpis' | 'ai-modules';

export const CustomizationStudio: React.FC<CustomizationStudioProps> = ({ state, onChangeState }) => {
  const [tab, setTab] = useState<StudioTab>('appearance');
  const [roleSearch, setRoleSearch] = useState('');
  const custom = resolveWorkspaceCustomization(state);

  const matchingRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return ROLE_PRESETS;
    return ROLE_PRESETS.filter((r) => r.label.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
  }, [roleSearch]);

  return (
    <section className="card detail-single-card" aria-label="Role Customization Studio">
      <div className="card-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Every Setting Editable · Active Role: {state.profile.roleTitle}</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={19} style={{ color: 'var(--accent-brass)' }} /> Role Customization Studio
          </h2>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onChangeState(resetCustomizationToRoleDefaults(state))}>
          <RotateCcw size={13} /> Reset to Role Defaults
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'end', padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
        <div className="field">
          <label htmlFor="studio-role-filter">Filter {ROLE_PRESETS.length} Role Presets</label>
          <input id="studio-role-filter" className="input" placeholder="Search role or category (e.g. Musicians, Freelance, Consultant)..." value={roleSearch} onChange={(e) => setRoleSearch(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="studio-role-select">Apply Role Preset ({matchingRoles.length} shown)</label>
          <select id="studio-role-select" className="input" value={custom.presetId} onChange={(e) => onChangeState(applyPresetCustomization(state, [e.target.value]))}>
            {matchingRoles.map((r) => <option key={r.id} value={r.id}>[{r.category}] {r.label}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="tablist" aria-label="Customization sections">
        <button type="button" role="tab" aria-selected={tab === 'appearance'} className={`btn btn-sm ${tab === 'appearance' ? 'btn-primary' : ''}`} onClick={() => setTab('appearance')}>Theme &amp; Labels</button>
        <button type="button" role="tab" aria-selected={tab === 'kpis'} className={`btn btn-sm ${tab === 'kpis' ? 'btn-primary' : ''}`} onClick={() => setTab('kpis')}>KPIs &amp; Quick Actions</button>
        <button type="button" role="tab" aria-selected={tab === 'ai-modules'} className={`btn btn-sm ${tab === 'ai-modules' ? 'btn-primary' : ''}`} onClick={() => setTab('ai-modules')}>AI, Pillars &amp; Modules</button>
      </div>

      {tab === 'appearance' && <ThemeAndLabelsEditor state={state} onChangeState={onChangeState} />}
      {tab === 'kpis' && <KpiAndActionsEditor state={state} onChangeState={onChangeState} />}
      {tab === 'ai-modules' && <AiPillarsModulesEditor state={state} onChangeState={onChangeState} />}
    </section>
  );
};
