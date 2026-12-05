import React from 'react';
import type { EnabledModules, SupervisorState, UserProfile } from '../../types';
import {
  patchCustomization, resolveWorkspaceCustomization, setAiQuickPrompts,
  setInboxKeywords, setSaturdayPillars, toggleCustomWidget, toggleEnabledModule,
} from '../../services/customization';

interface AiPillarsModulesEditorProps {
  state: SupervisorState;
  onChangeState: (next: SupervisorState) => void;
}

const MODULE_LABELS: [keyof EnabledModules, string][] = [
  ['commandRail', 'Daily Command Rail'], ['focusCockpit', 'Focus Cockpit'], ['quotas', 'Weekly Quotas'],
  ['habits', 'Daily Habits'], ['sleepTimer', 'Sleep Timer'], ['scheduler', 'Daily Scheduler'],
  ['saturdayReview', 'Weekly Review'], ['inboxDigest', 'Priority Inbox'], ['mcpHub', 'MCP Connectors Hub'],
];

const WIDGET_LABELS: [keyof UserProfile['customWidgets'], string][] = [
  ['showCommandRail', 'Command Rail Widget'], ['showGmailDigest', 'Email Digest Widget'],
  ['showWeeklyQuotas', 'Weekly Quotas Widget'], ['showViolinTimer', 'Instrument / Practice Timer'],
  ['showSkipCounter', 'Cardio / Rep Counter'], ['showRustTrack', 'Systems / Craft Track'],
];

export const AiPillarsModulesEditor: React.FC<AiPillarsModulesEditorProps> = ({ state, onChangeState }) => {
  const custom = resolveWorkspaceCustomization(state);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="field">
        <label htmlFor="cust-ai-directive">Role AI System Directive</label>
        <textarea id="cust-ai-directive" className="textarea" value={custom.aiSystemDirective} onChange={(e) => onChangeState(patchCustomization(state, { aiSystemDirective: e.target.value }))} />
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="cust-ai-prompts">AI Quick Prompts (one per line)</label>
          <textarea id="cust-ai-prompts" className="textarea" value={custom.aiQuickPrompts.join('\n')} onChange={(e) => onChangeState(setAiQuickPrompts(state, e.target.value.split('\n')))} />
        </div>
        <div className="field">
          <label htmlFor="cust-pillars">Weekly Review Pillars (one per line)</label>
          <textarea id="cust-pillars" className="textarea" value={custom.saturdayPillars.join('\n')} onChange={(e) => onChangeState(setSaturdayPillars(state, e.target.value.split('\n')))} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="cust-keywords">Inbox Priority Signal Keywords (comma-separated)</label>
        <input id="cust-keywords" className="input font-mono" value={custom.inboxPriorityKeywords.join(', ')} onChange={(e) => onChangeState(setInboxKeywords(state, e.target.value.split(',')))} />
      </div>

      <div className="field">
        <label>Enabled Workspace Modules</label>
        <div className="grid-3">
          {MODULE_LABELS.map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={custom.enabledModules[key]} onChange={(e) => onChangeState(toggleEnabledModule(state, key, e.target.checked))} />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Dashboard Widgets</label>
        <div className="grid-3">
          {WIDGET_LABELS.map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={state.profile.customWidgets[key]} onChange={(e) => onChangeState(toggleCustomWidget(state, key, e.target.checked))} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
