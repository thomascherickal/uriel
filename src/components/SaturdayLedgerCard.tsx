import React from 'react';
import type { SaturdayReview } from '../types';

export const SaturdayLedgerCard: React.FC<{ reviews: SaturdayReview[] }> = ({ reviews }) => (
  <div className="card">
    <div className="card-header">
      <h3 className="card-title">Saturday Review Ledger ({reviews.length})</h3>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {reviews.map((rev) => {
        const vals = Object.values(rev.pillarScores);
        const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        return (
          <div key={rev.id} style={{ padding: 14, borderRadius: 11, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong className="font-mono">Week of {rev.weekOf}</strong>
              <span className="pill pill-brass font-mono">{avg}% Avg</span>
            </div>
            <div style={{ fontSize: '0.84rem' }}><strong>Wins:</strong> {rev.wins}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}><strong>Blockers:</strong> {rev.blockers}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--accent-emerald)' }}><strong>Next Week Targets:</strong> {rev.nextWeekTargets}</div>
          </div>
        );
      })}
    </div>
  </div>
);
