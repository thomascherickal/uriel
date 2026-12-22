import React, { useMemo, useState } from 'react';
import { CalendarCheck, Download, FileText, Printer, Save } from 'lucide-react';
import type { SaturdayReview, SupervisorState } from '../types';
import { buildProgressReportJson, buildProgressReportMarkdown, computeCompositeScore } from '../services/supervisorState';
import { resolveWorkspaceCustomization } from '../services/customization/mutators';
import { SaturdayLedgerCard } from './SaturdayLedgerCard';
import { weeklyDraft } from '../services/insights/habitInsights';

interface SaturdayReportProps {
  state: SupervisorState;
  onAddReview: (review: SaturdayReview) => void;
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

export const SaturdayReport: React.FC<SaturdayReportProps> = ({ state, onAddReview }) => {
  const custom = resolveWorkspaceCustomization(state);
  const [mountDate] = useState(() => new Date());
  const todayIso = mountDate.toISOString().slice(0, 10);
  const isSaturday = mountDate.getDay() === 6;
  const [scores, setScores] = useState<Record<string, number>>(() =>
    state.saturdayReviews[0] ? { ...state.saturdayReviews[0].pillarScores } : Object.fromEntries(custom.saturdayPillars.map((p) => [p, 70]))
  );
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [nextWeekTargets, setNextWeekTargets] = useState('');
  const avgScore = useMemo(() => computeCompositeScore(scores), [scores]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onAddReview({
      id: `sat-${Date.now()}`, weekOf: todayIso, pillarScores: { ...scores },
      wins: wins.trim() || 'Maintained cadence across core pillars.',
      blockers: blockers.trim() || 'None logged.',
      nextWeekTargets: nextWeekTargets.trim() || 'Advance top 3 deadline milestones.',
      createdAt: new Date().toISOString(),
    });
    setWins(''); setBlockers(''); setNextWeekTargets('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Weekly Governance · {isSaturday ? 'TODAY IS SATURDAY' : 'Auto-highlighted every Saturday'}</div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarCheck size={20} style={{ color: 'var(--accent-brass)' }} /> {custom.labels.reviewLabel}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} className="no-print">
            <button type="button" className="btn btn-sm" onClick={() => downloadFile(buildProgressReportMarkdown(state, scores, avgScore), `progress-report-${todayIso}.md`, 'text/markdown')}><FileText size={14} /> Export Markdown</button>
            <button type="button" className="btn btn-sm" onClick={() => downloadFile(buildProgressReportJson(state, scores, avgScore), `progress-report-${todayIso}.json`, 'application/json')}><Download size={14} /> Export JSON</button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}><Printer size={14} /> Print / PDF</button>
          </div>
        </div>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-strong)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div className="eyebrow">Composite Weekly Adherence</div><div className="font-mono" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-brass)' }}>{avgScore}%</div></div>
              <span className={`pill ${avgScore >= 75 ? 'pill-emerald' : 'pill-brass'}`}>{avgScore >= 80 ? 'On Pace' : 'Tighten Sprint'}</span>
            </div>
            {Object.entries(scores).map(([pillar, val]) => (
              <div key={pillar} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem' }}><strong>{pillar}</strong><span className="font-mono">{val}%</span></div>
                <input type="range" min={0} max={100} step={5} value={val} onChange={(e) => setScores((prev) => ({ ...prev, [pillar]: Number(e.target.value) }))} style={{ width: '100%', accentColor: 'var(--accent-brass)' }} />
              </div>
            ))}
          </div>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" className="btn btn-sm" onClick={() => { const d = weeklyDraft(state); setWins(d.wins); setBlockers(d.blockers); }}>Fill from the last 7 days</button>
            <div className="field"><label>Key Wins This Week</label><textarea className="textarea" value={wins} onChange={(e) => setWins(e.target.value)} /></div>
            <div className="field"><label>Blockers &amp; Slippage Audit</label><textarea className="textarea" value={blockers} onChange={(e) => setBlockers(e.target.value)} /></div>
            <div className="field"><label>Next Week&apos;s Saturday Goal Commitments</label><textarea className="textarea" value={nextWeekTargets} onChange={(e) => setNextWeekTargets(e.target.value)} /></div>
            <button type="submit" className="btn btn-primary"><Save size={15} /> Log Saturday Review &amp; Lock Goals</button>
          </form>
        </div>
      </div>
      <SaturdayLedgerCard reviews={state.saturdayReviews} />
    </div>
  );
};
