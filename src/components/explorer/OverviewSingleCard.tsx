import React from 'react';
import { ArrowRight, Compass, Target } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { createDefaultSleepTimer, isWithinSleepWindow } from '../../services/sleepTimer';
import { getDefaultAiSummary } from '../../services/supervisorState';
import type { ExplorerNodeTarget } from '../../services/explorerTree';

interface OverviewSingleCardProps {
  state: SupervisorState;
  onSelectTarget: (target: ExplorerNodeTarget) => void;
}

export const OverviewSingleCard: React.FC<OverviewSingleCardProps> = ({ state, onSelectTarget }) => {
  const sleep = state.sleepTimer ?? createDefaultSleepTimer();
  const activeMcp = state.mcpConnectors.filter((c) => c.connected && c.permissionGranted).length;
  const openMail = state.gmailDigest.filter((m) => !m.handled).length;

  return (
    <section className="card detail-single-card" aria-label="Command Overview Detail Card">
      <div className="card-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Single-Card Focus · Select any label in Project Explorer</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={19} style={{ color: 'var(--accent-brass)' }} /> Command Overview
          </h2>
        </div>
        <span className="pill pill-brass font-mono">AI: {getDefaultAiSummary(state.aiProviders)}</span>
      </div>

      <div className="grid-4">
        <div className="detail-kpi"><span className="eyebrow">Anchor Projects</span><strong className="font-mono">{state.projects.length} Active</strong></div>
        <div className="detail-kpi"><span className="eyebrow">Check-In / Review</span><strong className="font-mono">{state.dailySchedule.timeOfDay} / {state.dailySchedule.reviewTimeOfDay ?? '16:00'}</strong></div>
        <div className="detail-kpi"><span className="eyebrow">Sleep Window</span><strong className="font-mono">{sleep.bedtimeStart}–{sleep.bedtimeEnd} {isWithinSleepWindow(sleep) ? '· Active' : ''}</strong></div>
        <div className="detail-kpi"><span className="eyebrow">MCP / Inbox</span><strong className="font-mono">{activeMcp}/{state.mcpConnectors.length} · {openMail} Open</strong></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
        <div className="eyebrow">Jump Directly to a Detailed Card</div>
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
