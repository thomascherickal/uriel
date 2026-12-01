import React from 'react';
import { Bell } from 'lucide-react';
import type { DailyScheduleConfig } from '../types';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface SchedulerConfigCardProps {
  schedule: DailyScheduleConfig;
  notifStatus: string;
  onChange: (next: DailyScheduleConfig) => void;
  onRequestNotif: () => void;
}

export const SchedulerConfigCard: React.FC<SchedulerConfigCardProps> = ({
  schedule, notifStatus, onChange, onRequestNotif,
}) => {
  const toggleDay = (dayIdx: number) => {
    const exists = schedule.daysOfWeek.includes(dayIdx);
    const nextDays = exists
      ? schedule.daysOfWeek.filter((d) => d !== dayIdx)
      : [...schedule.daysOfWeek, dayIdx].sort((a, b) => a - b);
    onChange({ ...schedule, daysOfWeek: nextDays });
  };

  return (
    <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontWeight: 600, cursor: 'pointer' }}>
        <input type="checkbox" checked={schedule.enabled} onChange={(e) => onChange({ ...schedule, enabled: e.target.checked })} />
        Enable Manual Daily Check-In &amp; Review Schedule
      </label>
      <div className="grid-3">
        <div className="field">
          <label htmlFor="sched-time">Daily Check-In (10:00 AM)</label>
          <input id="sched-time" type="time" className="input font-mono" value={schedule.timeOfDay} onChange={(e) => onChange({ ...schedule, timeOfDay: e.target.value, snoozedUntilIso: null })} />
        </div>
        <div className="field">
          <label htmlFor="sched-review-time">Daily Review (4:00 PM)</label>
          <input id="sched-review-time" type="time" className="input font-mono" value={schedule.reviewTimeOfDay ?? '16:00'} onChange={(e) => onChange({ ...schedule, reviewTimeOfDay: e.target.value, snoozedUntilIso: null })} />
        </div>
        <div className="field">
          <label htmlFor="sched-snooze">Snooze (mins)</label>
          <input id="sched-snooze" type="number" min={5} max={120} className="input font-mono" value={schedule.snoozeMinutes} onChange={(e) => onChange({ ...schedule, snoozeMinutes: Math.max(1, Number(e.target.value)) })} />
        </div>
      </div>
      <div>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Active Days of Week</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {DAY_LABELS.map((label, idx) => (
            <button key={label} type="button" className={`btn btn-sm ${schedule.daysOfWeek.includes(idx) ? 'btn-primary' : ''}`} onClick={() => toggleDay(idx)}>{label}</button>
          ))}
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.85rem', cursor: 'pointer' }}>
        <input type="checkbox" checked={schedule.autoOpenCheckIn} onChange={(e) => onChange({ ...schedule, autoOpenCheckIn: e.target.checked })} />
        Auto-open Check-In / Review modal at scheduled times
      </label>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={schedule.desktopNotifications} onChange={(e) => onChange({ ...schedule, desktopNotifications: e.target.checked })} />
          Local Browser Notifications ({notifStatus})
        </label>
        <button type="button" className="btn btn-sm" onClick={onRequestNotif}><Bell size={13} /> Request Permission</button>
      </div>
    </div>
  );
};
