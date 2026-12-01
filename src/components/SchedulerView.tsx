import React, { useEffect, useMemo, useState } from 'react';
import { AlarmClock, CalendarPlus, CheckCircle2, Play, Terminal } from 'lucide-react';
import type { DailyScheduleConfig } from '../types';
import {
  buildDailyCalendarIcs, buildOsAutoLaunchSnippet, formatCountdownMs,
  getNextScheduledRun, requestBrowserNotificationPermission,
} from '../services/scheduler';
import { SchedulerConfigCard } from './SchedulerConfigCard';

interface SchedulerViewProps {
  schedule: DailyScheduleConfig;
  onChange: (next: DailyScheduleConfig) => void;
  onRunNow: () => void;
}

function downloadIcsFile(content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'digital-supervisor-daily-checkin.ics'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({ schedule, onChange, onRunNow }) => {
  const [now, setNow] = useState(() => new Date());
  const [notifStatus, setNotifStatus] = useState<string>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nextRun = useMemo(() => getNextScheduledRun(schedule, now), [schedule, now]);
  const countdown = nextRun ? formatCountdownMs(nextRun.getTime() - now.getTime()) : 'Paused';
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4173';
  const osSnippets = useMemo(() => buildOsAutoLaunchSnippet(schedule, appUrl), [schedule, appUrl]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Automated Daily Governance · Goal Progress Check-In</div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlarmClock size={20} style={{ color: 'var(--accent-brass)' }} /> Daily Auto-Run Goal Scheduler
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`pill ${schedule.enabled ? 'pill-emerald' : ''} font-mono`}>Next Run: {countdown}</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={onRunNow}><Play size={14} /> Run Goal Check-In Now</button>
          </div>
        </div>
        <div className="grid-2" style={{ alignItems: 'start' }}>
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
          <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 7 }}><Terminal size={16} style={{ color: 'var(--accent-cobalt)' }} /> OS &amp; Calendar Auto-Launch</h3>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => downloadIcsFile(buildDailyCalendarIcs(schedule, appUrl))}><CalendarPlus size={14} /> Download .ics</button>
            </div>
            <div className="field"><label>Linux / macOS Crontab ({osSnippets.cron})</label><input className="input font-mono" readOnly value={osSnippets.macosLinux} /></div>
            <div className="field"><label>Windows Task Scheduler</label><input className="input font-mono" readOnly value={osSnippets.windows} /></div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title"><CheckCircle2 size={17} style={{ color: 'var(--accent-emerald)' }} /> Daily Check-In History ({schedule.history.length})</h3>
          {schedule.lastTriggeredDate && <span className="pill pill-emerald font-mono">Last: {schedule.lastTriggeredDate}</span>}
        </div>
        {schedule.history.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>No daily check-ins logged yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {schedule.history.map((item) => (
              <div key={item.id} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div><strong className="font-mono">{item.date}</strong><div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{item.summary}</div></div>
                <span className="pill pill-brass font-mono">{item.goalsUpdatedCount} goals</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
