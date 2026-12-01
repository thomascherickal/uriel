import React from 'react';
import { BedDouble, CheckSquare, MoonStar, SlidersHorizontal } from 'lucide-react';
import type { SleepReminderStyle, SleepTimerConfig, ThemeMode } from '../../types';
import {
  acknowledgeSleepReminder, getMinutesUntilBedtime, isWithinSleepWindow,
  snoozeSleepReminder, toggleSleepChecklistItem,
} from '../../services/sleepTimer';
import { BrandCompassIcon } from '../common/BrandCompassIcon';
import { TreeNodeCard } from '../common/TreeNodeCard';

interface SleepTimerViewProps {
  config: SleepTimerConfig;
  theme: ThemeMode;
  onChange: (next: SleepTimerConfig) => void;
}

export const SleepTimerView: React.FC<SleepTimerViewProps> = ({ config, theme, onChange }) => {
  const inWindow = isWithinSleepWindow(config);
  const minsUntil = getMinutesUntilBedtime(config);
  const hoursUntil = Math.floor(minsUntil / 60);
  const remMins = minsUntil % 60;
  const doneCount = config.checklist.filter((c) => c.done).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandCompassIcon theme={theme} size={42} />
          <div>
            <div className="eyebrow">Rest &amp; Recovery Guard · Gentle Nighttime Cadence</div>
            <h2 style={{ fontSize: '1.25rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BedDouble size={19} style={{ color: 'var(--accent-brass)' }} /> Sleep Timer &amp; Gentle Reminders
            </h2>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className={`pill ${inWindow ? 'pill-brass' : 'pill-emerald'} font-mono`}>
            {inWindow ? 'In Sleep Window' : `Bedtime in ${hoursUntil}h ${remMins}m`}
          </span>
          <button type="button" className="btn btn-sm" onClick={() => onChange(snoozeSleepReminder(config))}>Snooze {config.snoozeMinutes}m</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onChange(acknowledgeSleepReminder(config))}>Mark Winding Down</button>
        </div>
      </div>

      <TreeNodeCard level={1} defaultOpen={true} icon={<SlidersHorizontal size={16} />} title="Sleep Window & Reminder Controls" subtitle={`${config.bedtimeStart} → ${config.bedtimeEnd} · Every ${config.reminderIntervalMinutes} min`} badge={config.enabled ? 'Active' : 'Paused'} badgeTone={config.enabled ? 'emerald' : 'neutral'}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={config.enabled} onChange={(e) => onChange({ ...config, enabled: e.target.checked, dismissedForDate: null })} />
          Enable Gentle Sleep Reminders Between Selected Times
        </label>
        <div className="grid-4">
          <div className="field"><label htmlFor="sleep-start">Sleep Start</label><input id="sleep-start" type="time" className="input font-mono" value={config.bedtimeStart} onChange={(e) => onChange({ ...config, bedtimeStart: e.target.value, dismissedForDate: null })} /></div>
          <div className="field"><label htmlFor="sleep-end">Wake / End</label><input id="sleep-end" type="time" className="input font-mono" value={config.bedtimeEnd} onChange={(e) => onChange({ ...config, bedtimeEnd: e.target.value })} /></div>
          <div className="field"><label htmlFor="sleep-interval">Remind Every (m)</label><input id="sleep-interval" type="number" min={5} max={90} className="input font-mono" value={config.reminderIntervalMinutes} onChange={(e) => onChange({ ...config, reminderIntervalMinutes: Math.max(5, Number(e.target.value)) })} /></div>
          <div className="field"><label htmlFor="sleep-snooze">Snooze (m)</label><input id="sleep-snooze" type="number" min={5} max={60} className="input font-mono" value={config.snoozeMinutes} onChange={(e) => onChange({ ...config, snoozeMinutes: Math.max(5, Number(e.target.value)) })} /></div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="sleep-style">Gentle Reminder Style</label>
            <select id="sleep-style" className="select" value={config.gentleStyle} onChange={(e) => onChange({ ...config, gentleStyle: e.target.value as SleepReminderStyle })}>
              <option value="amber-chime">Warm Amber Banner + Soft Chime</option>
              <option value="calm-banner">Silent Calm Banner Only</option>
              <option value="breathing-cue">4-7-8 Breathing Cue Prompt</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="sleep-msg">Custom Gentle Message</label>
            <input id="sleep-msg" className="input" value={config.customMessage} onChange={(e) => onChange({ ...config, customMessage: e.target.value })} />
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={config.dimUiDuringWindow} onChange={(e) => onChange({ ...config, dimUiDuringWindow: e.target.checked })} />
          Gently dim interface brightness while inside the sleep window
        </label>
      </TreeNodeCard>

      <TreeNodeCard level={1} defaultOpen={true} icon={<MoonStar size={16} />} title="Nightly Wind-Down Checklist" subtitle={`${doneCount}/${config.checklist.length} completed`} badge={`${doneCount}/${config.checklist.length}`} badgeTone="brass">
        {config.checklist.map((item) => (
          <TreeNodeCard
            key={item.id}
            level={2}
            icon={<CheckSquare size={14} />}
            title={item.title}
            subtitle={item.done ? 'Completed for tonight' : 'Tap to inspect wind-down step'}
            badge={item.done ? 'Done' : 'Pending'}
            badgeTone={item.done ? 'emerald' : 'neutral'}
            actions={<input type="checkbox" aria-label={`Toggle ${item.title}`} checked={item.done} onChange={() => onChange(toggleSleepChecklistItem(config, item.id))} />}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{item.detail}</div>
          </TreeNodeCard>
        ))}
      </TreeNodeCard>
    </div>
  );
};
