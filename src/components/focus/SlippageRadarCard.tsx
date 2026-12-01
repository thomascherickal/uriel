import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Flame } from 'lucide-react';
import type { AnchorProject } from '../../types';
import { evaluateAllSlippage } from '../../services/slippage';

interface SlippageRadarCardProps {
  projects: AnchorProject[];
  onStartFocusForProject: (projectId: string) => void;
}

export const SlippageRadarCard: React.FC<SlippageRadarCardProps> = ({
  projects,
  onStartFocusForProject,
}) => {
  const reports = useMemo(() => evaluateAllSlippage(projects), [projects]);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="eyebrow">Hybrid Slippage Radar · Overdue + Velocity Pace</div>
          <h2 style={{ fontSize: '1.15rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Flame size={17} style={{ color: 'var(--accent-crimson)' }} /> Deadline Risk Radar
          </h2>
        </div>
        <span className="pill pill-crimson font-mono">
          {reports.filter((r) => r.level === 'red').length} Red · {reports.filter((r) => r.level === 'amber').length} Amber
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {reports.map((r) => {
          const pillClass =
            r.level === 'red'
              ? 'pill-crimson'
              : r.level === 'amber'
              ? 'pill-brass'
              : 'pill-emerald';
          return (
            <div
              key={r.projectId}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {r.level === 'on-track' ? (
                    <CheckCircle2 size={15} style={{ color: 'var(--accent-emerald)' }} />
                  ) : (
                    <AlertTriangle size={15} style={{ color: 'var(--accent-crimson)' }} />
                  )}
                  <strong>{r.projectName}</strong>
                  <span className={`pill ${pillClass} font-mono`}>{r.level.toUpperCase()}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                  {r.reason} · Remaining: <span className="font-mono">{r.remainingMilestones}</span> milestones
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onStartFocusForProject(r.projectId)}
              >
                Focus Sprint
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
