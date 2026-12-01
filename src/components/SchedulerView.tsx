import React, { useEffect, useMemo, useState } from 'react';
import { AlarmClock, CheckCircle2, Play } from 'lucide-react';
import type { DailyScheduleConfig, TimeBlock } from '../types';
import {
  formatCountdownMs, getNextReviewRun, getNextScheduledRun, requestBrowserNotificationPermission,
} from '../services/scheduler';
import { SchedulerConfigCard } from './SchedulerConfigCard';
import { ManualDayBlocksCard } from './ManualDayBlocksCard';
import { TreeNodeCard } from './common/TreeNodeCard';

interface SchedulerViewProps {
  schedule: DailyScheduleConfig;
  timeBlocks?: TimeBlock[];
  onChange: (next: DailyScheduleConfig) => void;
  onAddTimeBlock?: (block: Omit<TimeBlock, 'id'>) => void;
  onUpdateTimeBlock?: (id: string, patch: Partial<TimeBlock>) => void;
  onDeleteTimeBlock?: (id: string) => void;
  onRunNow: () => void;
}

const EMPTY_BLOCKS: TimeBlock[] = [];

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  schedule, timeBlocks = EMPTY_BLOCKS, onChange, onAddTimeBlock, onUpdateTimeBlock, onDeleteTimeBlock, onRunNow,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [notifStatus, setNotifStatus] = useState<string>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nextCheckIn = useMemo(() => getNextScheduledRun(schedule, now), [schedule, now]);
  const nextReview = useMemo(() => getNextReviewRun(schedule, now), [schedule, now]);
  const checkInCd = nextCheckIn ? formatCountdownMs(nextCheckIn.getTime() - now.getTime()) : 'Paused';
  const reviewCd = nextReview ? formatCountdownMs(nextReview.getTime() - now.getTime()) : 'Paused';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
          <div>
            <div className="eyebrow">Manual Local Day Scheduler · No Google Calendar Required</div>
            <h2 style={{ fontSize: '1.25rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlarmClock size={20} style={{ color: 'var(--accent-brass)' }} /> Daily Check-In (10:00 AM) &amp; Review (4:00 PM)
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill pill-emerald font-mono">Check-In: {checkInCd}</span>
            <span className="pill pill-cobalt font-mono">Review: {reviewCd}</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={onRunNow}><Play size={14} /> Run Goal Check-In Now</button>
          </div>
        </div>
        <SchedulerConfigCard
          schedule={schedule}
          notifStatus={notifStatus}
          onChange={onChange}
          onRequestNotif={async () => {
            const perm = await requestBrowserNotificationPermission();
            setNotifStatus(perm);
            if (perm === 'granted') onChange({ ...schedule, desktopNotifications: true });
          }}
        />
      </div>

      {onAddTimeBlock && onUpdateTimeBlock && onDeleteTimeBlock && (
        <ManualDayBlocksCard blocks={timeBlocks} onAdd={onAddTimeBlock} onUpdate={onUpdateTimeBlock} onDelete={onDeleteTimeBlock} />
      )}

      <TreeNodeCard level={1} icon={<CheckCircle2 size={16} />} title="Check-In & Review History" subtitle={schedule.lastTriggeredDate ? `Last check-in: ${schedule.lastTriggeredDate}` : 'No entries logged yet'} badge={`${schedule.history.length} Logs`} badgeTone="emerald">
        {schedule.history.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>No daily check-ins or 4:00 PM reviews logged yet.</p>
        ) : (
          schedule.history.map((item) => (
            <TreeNodeCard key={item.id} level={2} title={item.date} subtitle={item.summary} badge={`${item.goalsUpdatedCount} goals`} badgeTone="brass">
              <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>Completed: {item.completedAt}</div>
            </TreeNodeCard>
          ))
        )}
      </TreeNodeCard>
    </div>
  );
};
