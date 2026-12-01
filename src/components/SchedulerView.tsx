import React, { useEffect, useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  CalendarPlus,
  CheckCircle2,
  Play,
  Terminal,
} from 'lucide-react';
import type { DailyScheduleConfig } from '../types';
import {
  buildDailyCalendarIcs,
  buildOsAutoLaunchSnippet,
  formatCountdownMs,
  getNextScheduledRun,
  requestBrowserNotificationPermission,
} from '../services/scheduler';

interface SchedulerViewProps {
  schedule: DailyScheduleConfig;
  onChange: (next: DailyScheduleConfig) => void;
  onRunNow: () => void;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function downloadIcsFile(content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'digital-supervisor-daily-checkin.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  schedule,
  onChange,
  onRunNow,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  );

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nextRun = useMemo(() => getNextScheduledRun(schedule, now), [schedule, now]);
  const countdown = nextRun ? formatCountdownMs(nextRun.getTime() - now.getTime()) : 'Paused';
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4173';
  const osSnippets = useMemo(
    () => buildOsAutoLaunchSnippet(schedule, appUrl),
    [schedule, appUrl]
  );

  const toggleDay = (dayIdx: number) => {
    const exists = schedule.daysOfWeek.includes(dayIdx);
    const nextDays = exists
      ? schedule.daysOfWeek.filter((d) => d !== dayIdx)
      : [...schedule.daysOfWeek, dayIdx].sort((a, b) => a - b);
    onChange({ ...schedule, daysOfWeek: nextDays });
  };

  const handleEnableNotifications = async () => {
    const perm = await requestBrowserNotificationPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      onChange({ ...schedule, desktopNotifications: true });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Automated Daily Governance · Goal Progress Check-In</div>
            <h2 style={{ fontSize: '1.35rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlarmClock size={20} style={{ color: 'var(--accent-brass)' }} />
              Daily Auto-Run Goal Scheduler
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`pill ${schedule.enabled ? 'pill-emerald' : ''} font-mono`}>
              Next Run: {countdown}
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={onRunNow}>
              <Play size={14} /> Run Goal Check-In Now
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Configuration */}
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={schedule.enabled}
                onChange={(e) => onChange({ ...schedule, enabled: e.target.checked })}
              />
              Enable Daily Auto-Run Goal Check-In
            </label>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="sched-time">Fixed Daily Time (24h)</label>
                <input
                  id="sched-time"
                  type="time"
                  className="input font-mono"
                  value={schedule.timeOfDay}
                  onChange={(e) =>
                    onChange({
                      ...schedule,
                      timeOfDay: e.target.value,
                      snoozedUntilIso: null,
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="sched-snooze">Snooze Duration (mins)</label>
                <input
                  id="sched-snooze"
                  type="number"
                  min={5}
                  max={120}
                  className="input font-mono"
                  value={schedule.snoozeMinutes}
                  onChange={(e) =>
                    onChange({ ...schedule, snoozeMinutes: Math.max(1, Number(e.target.value)) })
                  }
                />
              </div>
            </div>

            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Active Days of Week</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {DAY_LABELS.map((label, idx) => {
                  const active = schedule.daysOfWeek.includes(idx);
                  return (
                    <button
                      key={label}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : ''}`}
                      onClick={() => toggleDay(idx)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.86rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={schedule.autoOpenCheckIn}
                onChange={(e) => onChange({ ...schedule, autoOpenCheckIn: e.target.checked })}
              />
              Auto-open Daily Goal Update Modal when scheduled time arrives
            </label>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={schedule.desktopNotifications}
                  onChange={(e) =>
                    onChange({ ...schedule, desktopNotifications: e.target.checked })
                  }
                />
                Fire Desktop / Mobile Push Notification ({notifStatus})
              </label>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => void handleEnableNotifications()}
              >
                <Bell size={13} /> Request Notification Permission
              </button>
            </div>
          </div>

          {/* OS & Calendar Auto-Launch Integrations */}
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Terminal size={16} style={{ color: 'var(--accent-cobalt)' }} /> OS &amp; Calendar Auto-Launch
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => downloadIcsFile(buildDailyCalendarIcs(schedule, appUrl))}
              >
                <CalendarPlus size={14} /> Download .ics Alarm
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              When the PWA is open, the in-app scheduler triggers automatically at{' '}
              <strong className="font-mono">{schedule.timeOfDay}</strong>. To auto-open the PWA
              even when your browser is closed, install the recurring <code>.ics</code> calendar
              alarm or add this OS schedule:
            </p>

            <div className="field">
              <label>Linux / macOS Crontab ({osSnippets.cron})</label>
              <input className="input font-mono" readOnly value={osSnippets.macosLinux} />
            </div>
            <div className="field">
              <label>Windows Task Scheduler</label>
              <input className="input font-mono" readOnly value={osSnippets.windows} />
            </div>
          </div>
        </div>
      </div>

      {/* Check-In History */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <CheckCircle2 size={17} style={{ color: 'var(--accent-emerald)' }} /> Daily Check-In History ({schedule.history.length})
          </h3>
          {schedule.lastTriggeredDate && (
            <span className="pill pill-emerald font-mono">
              Last completed: {schedule.lastTriggeredDate}
            </span>
          )}
        </div>
        {schedule.history.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            No daily check-ins logged yet. Click <strong>Run Goal Check-In Now</strong> or wait for{' '}
            <span className="font-mono">{schedule.timeOfDay}</span>.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {schedule.history.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong className="font-mono">{item.date}</strong>
                  <div style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {item.summary}
                  </div>
                </div>
                <span className="pill pill-brass font-mono">
                  {item.goalsUpdatedCount} goals updated
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
