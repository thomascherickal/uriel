import React from 'react';
import { Calendar, Clock, Flag, Target } from 'lucide-react';
import type { AnchorProject } from '../../types';
import { daysUntilDeadline } from '../../services/supervisorState';
import { TreeNodeCard } from '../common/TreeNodeCard';

interface ProjectTreeCardProps {
  proj: AnchorProject;
  defaultOpen?: boolean;
  onToggleMilestone: (milestoneId: string) => void;
}

export const ProjectTreeCard: React.FC<ProjectTreeCardProps> = ({
  proj,
  defaultOpen = false,
  onToggleMilestone,
}) => {
  const daysLeft = daysUntilDeadline(proj.deadline);
  const doneCount = proj.milestones.filter((m) => m.done).length;
  const riskTone = daysLeft <= 14 && proj.progressPct < 75 ? 'crimson' : proj.progressPct >= 70 ? 'emerald' : 'brass';

  return (
    <TreeNodeCard
      level={1}
      defaultOpen={defaultOpen}
      icon={<Target size={16} />}
      title={proj.name}
      subtitle={`Due ${proj.deadline} · ${daysLeft}d left · ${proj.currentMetricLabel}`}
      badge={`${proj.progressPct}%`}
      badgeTone={riskTone}
    >
      <div className="progress-track"><div className="progress-fill" style={{ width: `${proj.progressPct}%` }} /></div>
      <TreeNodeCard
        level={2}
        defaultOpen={true}
        icon={<Flag size={14} />}
        title="Milestones Breakdown"
        subtitle={`${doneCount} of ${proj.milestones.length} completed`}
        badge={`${doneCount}/${proj.milestones.length}`}
        badgeTone="cobalt"
      >
        {proj.milestones.map((m) => (
          <TreeNodeCard
            key={m.id}
            level={3}
            title={m.title}
            subtitle={`Due ${m.dueDate}${m.scheduledTime ? ` at ${m.scheduledTime}` : ''} · ${m.frequency ?? 'once'}`}
            badge={m.done ? 'Done' : m.priority.toUpperCase()}
            badgeTone={m.done ? 'emerald' : m.priority === 'critical' ? 'crimson' : 'brass'}
            actions={
              <input
                type="checkbox"
                aria-label={`Toggle milestone ${m.title}`}
                checked={m.done}
                onChange={() => onToggleMilestone(m.id)}
              />
            }
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, fontSize: '0.78rem' }}>
              <div><span className="eyebrow">Due Date</span><div className="font-mono">{m.dueDate}</div></div>
              <div><span className="eyebrow">Manual Time</span><div className="font-mono">{m.scheduledTime ?? 'Flexible'}</div></div>
              <div><span className="eyebrow">Cadence</span><div>{m.frequency ?? 'One-time'}</div></div>
              <div><span className="eyebrow">Session Limit</span><div className="font-mono">{m.timeLimitMinutes ? `${m.timeLimitMinutes} min` : 'Unbounded'}</div></div>
            </div>
          </TreeNodeCard>
        ))}
      </TreeNodeCard>
      <TreeNodeCard
        level={2}
        icon={<Clock size={14} />}
        title="Execution Telemetry & Limits"
        subtitle={`Category: ${proj.category.toUpperCase()} · Cadence: ${proj.frequency ?? 'daily'}`}
        badge={`${daysLeft}d left`}
        badgeTone={riskTone}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, fontSize: '0.78rem' }}>
          <div><span className="eyebrow">Current Metric</span><div>{proj.currentMetricLabel}</div></div>
          <div><span className="eyebrow">Daily Cap</span><div className="font-mono">{proj.dailyTimeLimitMinutes ? `${proj.dailyTimeLimitMinutes} min/day` : 'No cap'}</div></div>
          <div><span className="eyebrow">Target Limit</span><div className="font-mono">{proj.targetLimit ?? 'Milestone-driven'}</div></div>
          <div><span className="eyebrow">Deadline</span><div className="font-mono"><Calendar size={12} style={{ verticalAlign: 'middle' }} /> {proj.deadline}</div></div>
        </div>
      </TreeNodeCard>
    </TreeNodeCard>
  );
};
