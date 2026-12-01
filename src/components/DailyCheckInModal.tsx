import React, { useState } from 'react';
import { AlarmClock, CheckCircle2, Clock } from 'lucide-react';
import type { AnchorProject, DailyHabit, WeeklyQuota } from '../types';
import { CheckInFields } from './CheckInFields';

interface DailyCheckInModalProps {
  scheduledTime: string;
  snoozeMinutes: number;
  projects: AnchorProject[];
  quotas: WeeklyQuota[];
  habits: DailyHabit[];
  onComplete: (payload: {
    projects: AnchorProject[];
    quotas: WeeklyQuota[];
    habits: DailyHabit[];
    summary: string;
    goalsUpdatedCount: number;
  }) => void;
  onSnooze: () => void;
  onDismiss: () => void;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  scheduledTime, snoozeMinutes, projects, quotas, habits, onComplete, onSnooze, onDismiss,
}) => {
  const [draftProjects, setDraftProjects] = useState(projects);
  const [draftQuotas, setDraftQuotas] = useState(quotas);
  const [draftHabits, setDraftHabits] = useState(habits);
  const [summary, setSummary] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      projects: draftProjects,
      quotas: draftQuotas,
      habits: draftHabits,
      summary,
      goalsUpdatedCount: draftProjects.length + draftQuotas.length + draftHabits.length,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="daily-checkin-title">
      <form onSubmit={handleSubmit} className="modal-panel" style={{ width: 'min(680px, 100%)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-dial"><AlarmClock size={18} /></div>
            <div>
              <div className="eyebrow">Scheduled Daily Run · {scheduledTime}</div>
              <h2 id="daily-checkin-title" style={{ fontSize: '1.2rem' }}>Daily Goal Progress Check-In</h2>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onSnooze}><Clock size={14} /> Snooze {snoozeMinutes}m</button>
        </div>

        <CheckInFields
          projects={draftProjects}
          quotas={draftQuotas}
          habits={draftHabits}
          onProjectsChange={setDraftProjects}
          onQuotasChange={setDraftQuotas}
          onHabitsChange={setDraftHabits}
        />

        <div className="field">
          <label htmlFor="checkin-summary">Daily Progress Note</label>
          <textarea id="checkin-summary" className="textarea" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Key progress achieved today and #1 focus for tomorrow..." />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn" onClick={onDismiss}>Close</button>
          <button type="submit" className="btn btn-primary"><CheckCircle2 size={15} /> Save Today&apos;s Goal Progress</button>
        </div>
      </form>
    </div>
  );
};
