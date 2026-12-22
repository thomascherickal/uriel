import React from 'react';
import {
  ACCENT_PALETTES, LAYOUT_DENSITIES, type ScreenKey, type SupervisorState, type ThemeMode, type UserProfile, type WorkspaceLabels,
} from '../../types';
import { THEMES } from '../../data/themes';
import {
  patchCustomization, patchWorkspaceLabels, resolveWorkspaceCustomization, updateWorkspaceAppearance,
} from '../../services/customization';

interface ThemeAndLabelsEditorProps {
  state: SupervisorState;
  onChangeState: (next: SupervisorState) => void;
}

const LANDING_OPTIONS: ScreenKey[] = ['command', 'focus', 'goals', 'habits', 'saturday', 'inbox', 'scheduler', 'sleep'];
const PERSONAS: UserProfile['coachingPersona'][] = ['commander', 'conductor', 'strategist', 'calm-coach'];
const LABEL_FIELDS: [keyof WorkspaceLabels, string][] = [
  ['commandTitle', 'Command Overview Title'],
  ['projectsLabel', 'Projects Section Label'],
  ['quotasLabel', 'Weekly Quotas Label'],
  ['habitsLabel', 'Daily Habits Label'],
  ['reviewLabel', 'Weekly Review Label'],
  ['inboxLabel', 'Priority Inbox Label'],
];

export const ThemeAndLabelsEditor: React.FC<ThemeAndLabelsEditorProps> = ({ state, onChangeState }) => {
  const custom = resolveWorkspaceCustomization(state);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="grid-3">
        <div className="field">
          <label htmlFor="cust-theme">Theme Mode</label>
          <select id="cust-theme" className="input" value={state.theme} onChange={(e) => onChangeState(updateWorkspaceAppearance(state, { theme: e.target.value as ThemeMode }))}>
            {THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cust-persona">Coaching Persona</label>
          <select id="cust-persona" className="input" value={state.profile.coachingPersona} onChange={(e) => onChangeState(updateWorkspaceAppearance(state, { coachingPersona: e.target.value as UserProfile['coachingPersona'] }))}>
            {PERSONAS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cust-landing">Default Landing View</label>
          <select id="cust-landing" className="input" value={custom.defaultLandingView} onChange={(e) => onChangeState(patchCustomization(state, { defaultLandingView: e.target.value as ScreenKey }))}>
            {LANDING_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Accent Palette</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {ACCENT_PALETTES.map((pal) => (
            <button key={pal} type="button" aria-pressed={custom.accentPalette === pal} className={`btn btn-sm ${custom.accentPalette === pal ? 'btn-primary' : ''}`} onClick={() => onChangeState(patchCustomization(state, { accentPalette: pal }))}>{pal}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Layout Density</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {LAYOUT_DENSITIES.map((d) => (
            <button key={d} type="button" aria-pressed={custom.layoutDensity === d} className={`btn btn-sm ${custom.layoutDensity === d ? 'btn-primary' : ''}`} onClick={() => onChangeState(patchCustomization(state, { layoutDensity: d }))}>{d}</button>
          ))}
        </div>
      </div>

      <div className="grid-4">
        <div className="field">
          <label htmlFor="cust-sprint">Focus Sprint (mins)</label>
          <input id="cust-sprint" type="number" min={10} max={120} className="input font-mono" value={custom.focusSprintMinutes} onChange={(e) => onChangeState(patchCustomization(state, { focusSprintMinutes: Math.max(10, Number(e.target.value) || 25) }))} />
        </div>
        <div className="field">
          <label htmlFor="cust-break">Break (mins)</label>
          <input id="cust-break" type="number" min={5} max={30} className="input font-mono" value={custom.breakMinutes} onChange={(e) => onChangeState(patchCustomization(state, { breakMinutes: Math.max(5, Number(e.target.value) || 10) }))} />
        </div>
        <div className="field">
          <label htmlFor="cust-start">Work Start</label>
          <input id="cust-start" type="time" className="input font-mono" value={state.profile.workStart} onChange={(e) => onChangeState(updateWorkspaceAppearance(state, { workStart: e.target.value }))} />
        </div>
        <div className="field">
          <label htmlFor="cust-end">Work End</label>
          <input id="cust-end" type="time" className="input font-mono" value={state.profile.workEnd} onChange={(e) => onChangeState(updateWorkspaceAppearance(state, { workEnd: e.target.value }))} />
        </div>
      </div>

      <div className="grid-2">
        {LABEL_FIELDS.map(([key, label]) => (
          <div key={key} className="field">
            <label htmlFor={`cust-lbl-${key}`}>{label}</label>
            <input id={`cust-lbl-${key}`} className="input" value={custom.labels[key]} onChange={(e) => onChangeState(patchWorkspaceLabels(state, { [key]: e.target.value }))} />
          </div>
        ))}
      </div>
    </div>
  );
};
