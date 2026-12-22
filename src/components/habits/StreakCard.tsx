import React from 'react';
import { Flame } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { habitHeatmap, habitStreak } from '../../services/insights/habitInsights';

export const StreakCard: React.FC<{ state: SupervisorState }> = ({ state }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
    <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}><Flame size={16} /> Streaks</h2>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {state.habits.map((h) => <span key={h.id} className="pill font-mono">{h.label}: {habitStreak(state, h)}d</span>)}
    </div>
    <div role="img" aria-label="Habits met over the last 12 weeks" style={{ display: 'grid', gridTemplateRows: 'repeat(7, 10px)', gridAutoFlow: 'column', gridAutoColumns: '10px', gap: 3 }}>
      {habitHeatmap(state).map((d) => (
        <span key={d.date} title={`${d.date}: ${Math.round(d.share * 100)}%`} style={{ borderRadius: 2, background: 'var(--accent-emerald)', opacity: 0.12 + d.share * 0.88 }} />
      ))}
    </div>
    <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>One missed day in seven counts as rest and keeps a streak going.</span>
  </div>
);
