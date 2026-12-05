import React from 'react';
import { ArrowRight, Compass, Sliders, Sparkles, Target } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { createDefaultSleepTimer, isWithinSleepWindow } from '../../services/sleepTimer';
import { getDefaultAiSummary } from '../../services/supervisorState';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';
import { resolveTargetForScreen, type ExplorerNodeTarget } from '../../services/explorerTree';

interface OverviewSingleCardProps {
  state: SupervisorState;
  onSelectTarget: (target: ExplorerNodeTarget) => void;
  onAskAi?: (prompt: string) => void;
}

export const OverviewSingleCard: React.FC<OverviewSingleCardProps> = ({ state, onSelectTarget, onAskAi }) => {
  const sleep = state.sleepTimer ?? createDefaultSleepTimer();
  const custom = resolveWorkspaceCustomization(state);
  const activeMcp = state.mcpConnectors.filter((c) => c.connected && c.permissionGranted).length;
  const openMail = state.gmailDigest.filter((m) => !m.handled).length;

  return (
    <section className="card detail-single-card" aria-label="Command Overview Detail Card">
      <div className="card-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">{state.profile.roleTitle} · {custom.accentPalette} · {custom.layoutDensity}</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={19} style={{ color: 'var(--accent-brass)' }} /> {custom.labels.commandTitle}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill pill-brass font-mono">AI: {getDefaultAiSummary(state.aiProviders)}</span>
          <button type="button" className="btn btn-sm" onClick={() => onSelectTarget({ kind: 'customization' })}>
            <Sliders size={13} /> Customize Role
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="detail-kpi"><span className="eyebrow">{custom.labels.projectsLabel}</span><strong className="font-mono">{state.projects.length} Active</strong></div>
        <div className="detail-kpi"><span className="eyebrow">Check-In / Review</span><strong className="font-mono">{state.dailySchedule.timeOfDay} / {state.dailySchedule.reviewTimeOfDay ?? '16:00'}</strong></div>
        <div className="detail-kpi"><span className="eyebrow">Sleep Window</span><strong className="font-mono">{sleep.bedtimeStart}–{sleep.bedtimeEnd} {isWithinSleepWindow(sleep) ? '· Active' : ''}</strong></div>
        <div className="detail-kpi"><span className="eyebrow">MCP / Inbox</span><strong className="font-mono">{activeMcp}/{state.mcpConnectors.length} · {openMail} Open</strong></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="eyebrow">Role-Tailored KPIs</div>
        <div className="grid-3">
          {custom.roleKpis.map((kpi) => (
            <div key={kpi.id} className="detail-kpi">
              <span className="eyebrow">{kpi.label}</span>
              <strong className="font-mono">{kpi.value} / {kpi.target} {kpi.unit}</strong>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="eyebrow">Role Quick Actions</div>
        <div className="grid-3">
          {custom.quickActions.map((qa) => (
            <button key={qa.id} type="button" className="detail-jump-row" onClick={() => { onSelectTarget(resolveTargetForScreen(qa.targetScreen, state)); onAskAi?.(qa.prompt); }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}><Sparkles size={13} style={{ color: 'var(--accent-brass)' }} /> {qa.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
        <div className="eyebrow">Jump Directly to {custom.labels.projectsLabel}</div>
        <div className="grid-2">
          {state.projects.map((p) => (
            <button key={p.id} type="button" className="detail-jump-row" onClick={() => onSelectTarget({ kind: 'project', projectId: p.id })}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Target size={14} style={{ color: 'var(--accent-brass)' }} /> <strong>{p.name}</strong></span>
              <span className="pill pill-brass font-mono">{p.progressPct}% <ArrowRight size={11} /></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
