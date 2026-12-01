import React from 'react';
import { BedDouble, CheckCircle2, Clock } from 'lucide-react';
import type { SleepTimerConfig } from '../../types';

interface SleepReminderBannerProps {
  config: SleepTimerConfig;
  onSnooze: () => void;
  onAcknowledge: () => void;
  onOpenSettings: () => void;
}

export const SleepReminderBanner: React.FC<SleepReminderBannerProps> = ({
  config, onSnooze, onAcknowledge, onOpenSettings,
}) => (
  <div className="sleep-banner no-print" role="status" aria-live="polite">
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <BedDouble size={20} style={{ color: 'var(--accent-brass)', flexShrink: 0 }} />
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
          Gentle Sleep Reminder ({config.bedtimeStart} – {config.bedtimeEnd})
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{config.customMessage}</div>
      </div>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button type="button" className="btn btn-sm" onClick={onSnooze}>
        <Clock size={13} /> Snooze {config.snoozeMinutes}m
      </button>
      <button type="button" className="btn btn-sm btn-primary" onClick={onAcknowledge}>
        <CheckCircle2 size={13} /> Starting Sleep
      </button>
      <button type="button" className="btn btn-sm" onClick={onOpenSettings}>Customize</button>
    </div>
  </div>
);
