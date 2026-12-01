import React, { useMemo, useState } from 'react';
import { CalendarCheck, Download, FileText, Printer, Save } from 'lucide-react';
import type { SaturdayReview, SupervisorState } from '../types';

interface SaturdayReportProps {
  state: SupervisorState;
  onAddReview: (review: SaturdayReview) => void;
}

const DEFAULT_PILLARS = [
  'Book (Dec 31)',
  'Sentinel-RAG (Dec 15)',
  'Apps & Articles (2+2)',
  'Rust Systems Track',
  'Fitness (600 Skips + 4pm)',
  'Violin (2h/day)',
  'Gmail & Comms',
];

export const SaturdayReport: React.FC<SaturdayReportProps> = ({ state, onAddReview }) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const isSaturday = new Date().getDay() === 6;

  const [scores, setScores] = useState<Record<string, number>>(() => {
    const latest = state.saturdayReviews[0];
    if (latest) return { ...latest.pillarScores };
    return Object.fromEntries(DEFAULT_PILLARS.map((p) => [p, 70]));
  });
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [nextWeekTargets, setNextWeekTargets] = useState('');

  const avgScore = useMemo(() => {
    const vals = Object.values(scores);
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [scores]);

  const handleSaveSaturday = (e: React.FormEvent) => {
    e.preventDefault();
    const review: SaturdayReview = {
      id: `sat-${Date.now()}`,
      weekOf: todayIso,
      pillarScores: { ...scores },
      wins: wins.trim() || 'Maintained cadence across core pillars.',
      blockers: blockers.trim() || 'None logged.',
      nextWeekTargets: nextWeekTargets.trim() || 'Advance top 3 deadline milestones.',
      createdAt: new Date().toISOString(),
    };
    onAddReview(review);
    setWins('');
    setBlockers('');
    setNextWeekTargets('');
  };

  const buildMarkdownReport = () => {
    const lines = [
      `# Digital Supervisor — Detailed Progress Report`,
      `**Owner:** ${state.profile.name} (${state.profile.email})`,
      `**Generated:** ${new Date().toLocaleString()}`,
      `**Weekly Composite Adherence:** ${avgScore}%`,
      '',
      '## 1. Anchor Projects & Deadlines',
      ...state.projects.map(
        (p) =>
          `- **${p.name}** (Due \`${p.deadline}\`, **${p.progressPct}%**): ${p.currentMetricLabel}\n` +
          p.milestones
            .map((m) => `  - [${m.done ? 'x' : ' '}] ${m.title} (Due ${m.dueDate})`)
            .join('\n')
      ),
      '',
      '## 2. Weekly Publishing Quotas',
      ...state.weeklyQuotas.map(
        (q) => `- **${q.label}**: ${q.completedThisWeek} / ${q.targetPerWeek} ${q.unit}`
      ),
      '',
      '## 3. Daily Non-Negotiables',
      ...state.habits.map(
        (h) => `- **${h.label}**: ${h.currentValue} / ${h.targetValue} ${h.unit}`
      ),
      '',
      '## 4. Saturday Pillar Scores',
      ...Object.entries(scores).map(([k, v]) => `- **${k}**: ${v}%`),
      '',
      '## 5. Historical Saturday Reviews',
      ...state.saturdayReviews.map(
        (r) =>
          `### Week of ${r.weekOf}\n- **Wins:** ${r.wins}\n- **Blockers:** ${r.blockers}\n- **Next Week Targets:** ${r.nextWeekTargets}`
      ),
    ];
    return lines.join('\n');
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">
              Weekly Governance · {isSaturday ? 'TODAY IS SATURDAY — GOAL-SETTING RITUAL ACTIVE' : 'Auto-highlighted every Saturday'}
            </div>
            <h2 style={{ fontSize: '1.35rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarCheck size={20} style={{ color: 'var(--accent-brass)' }} />
              Saturday Goal-Setting &amp; Detailed Progress Reports
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} className="no-print">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                downloadFile(buildMarkdownReport(), `progress-report-${todayIso}.md`, 'text/markdown')
              }
            >
              <FileText size={14} /> Export Markdown
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                downloadFile(
                  JSON.stringify({ generatedAt: new Date().toISOString(), avgScore, scores, reviews: state.saturdayReviews }, null, 2),
                  `progress-report-${todayIso}.json`,
                  'application/json'
                )
              }
            >
              <Download size={14} /> Export JSON
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
              <Printer size={14} /> Print / PDF Report
            </button>
          </div>
        </div>

        {/* Composite Score & Pillar Bars */}
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div className="eyebrow">Composite Weekly Adherence</div>
                <div className="font-mono" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-brass)' }}>
                  {avgScore}%
                </div>
              </div>
              <span className={`pill ${avgScore >= 75 ? 'pill-emerald' : 'pill-brass'}`}>
                {avgScore >= 80 ? 'On Pace for Deadlines' : 'Tighten Sprint Focus'}
              </span>
            </div>

            {Object.entries(scores).map(([pillar, val]) => (
              <div key={pillar} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem' }}>
                  <strong>{pillar}</strong>
                  <span className="font-mono">{val}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={val}
                  onChange={(e) =>
                    setScores((prev) => ({ ...prev, [pillar]: Number(e.target.value) }))
                  }
                  style={{ width: '100%', accentColor: 'var(--accent-brass)' }}
                />
              </div>
            ))}
          </div>

          <form onSubmit={handleSaveSaturday} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label>Key Wins This Week</label>
              <textarea
                className="textarea"
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                placeholder="Pages edited, apps/articles shipped, Rust modules completed, skip & violin streaks..."
              />
            </div>
            <div className="field">
              <label>Blockers &amp; Slippage Audit</label>
              <textarea
                className="textarea"
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder="Where did time leak? What threatens Dec 15 or Dec 31?"
              />
            </div>
            <div className="field">
              <label>Next Week&apos;s Saturday Goal Commitments</label>
              <textarea
                className="textarea"
                value={nextWeekTargets}
                onChange={(e) => setNextWeekTargets(e.target.value)}
                placeholder="Set your exact non-negotiable targets for the coming week..."
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Log Saturday Review &amp; Lock Next Week&apos;s Goals
            </button>
          </form>
        </div>
      </div>

      {/* Review Archive */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Saturday Review Ledger ({state.saturdayReviews.length})</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {state.saturdayReviews.map((rev) => {
            const vals = Object.values(rev.pillarScores);
            const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
            return (
              <div
                key={rev.id}
                style={{
                  padding: 14,
                  borderRadius: 11,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong className="font-mono">Week of {rev.weekOf}</strong>
                  <span className="pill pill-brass font-mono">{avg}% Avg</span>
                </div>
                <div style={{ fontSize: '0.84rem' }}>
                  <strong>Wins:</strong> {rev.wins}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  <strong>Blockers:</strong> {rev.blockers}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--accent-emerald)' }}>
                  <strong>Next Week Targets:</strong> {rev.nextWeekTargets}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
