import React, { useMemo } from 'react';
import { BarChart3, Flame } from 'lucide-react';
import type { FocusSession } from '../../types';
import { computeFocusInsights } from '../../services/insights/focusInsights';

interface FocusInsightsCardProps {
  sessions: FocusSession[];
  now?: Date;
}

export const FocusInsightsCard: React.FC<FocusInsightsCardProps> = ({ sessions, now }) => {
  const insights = useMemo(() => computeFocusInsights(sessions, now), [sessions, now]);
  const peak = Math.max(1, ...insights.days.map((d) => d.minutes));
  const stats = [
    ['Focus this week', `${insights.totalMinutes} min`],
    ['Sessions', String(insights.sessionCount)],
    ['Avg distractions', String(insights.avgDistractions)],
    ['Top target', insights.topTarget ? `${insights.topTarget.label} (${insights.topTarget.minutes}m)` : '—'],
  ];
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <h3 className="card-title"><BarChart3 size={16} style={{ color: 'var(--accent-cobalt)' }} /> Focus Insights · Last 7 Days</h3>
        <span className="pill pill-brass font-mono"><Flame size={12} /> {insights.streakDays}-day streak</span>
      </div>
      <div className="grid-4">
        {stats.map(([label, value]) => (
          <div key={label}><div className="eyebrow">{label}</div><div className="font-mono" style={{ fontWeight: 700 }}>{value}</div></div>
        ))}
      </div>
      <div role="img" aria-label="Focus minutes per day for the last 7 days" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, alignItems: 'end', height: 70 }}>
        {insights.days.map((d) => (
          <div key={d.date} title={`${d.date}: ${d.minutes} min`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div style={{ width: '100%', height: Math.max(3, Math.round((d.minutes / peak) * 50)), borderRadius: 4, background: d.minutes ? 'var(--accent-brass)' : 'var(--border-hairline)' }} />
            <span className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>{d.date.slice(5)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
