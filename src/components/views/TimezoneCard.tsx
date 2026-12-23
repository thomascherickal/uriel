import React from 'react';
import { Globe } from 'lucide-react';
import { deviceTimezone, listTimezones, localTimeIn } from '../../services/timezones';

interface TimezoneCardProps { timezone: string; onChange: (timezone: string) => void }

/** Settings card: timezone filled in from the device, with a list to change it and a live clock. */
export const TimezoneCard: React.FC<TimezoneCardProps> = ({ timezone, onChange }) => {
  const device = deviceTimezone();
  const zones = listTimezones();
  const preview = localTimeIn(timezone);
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 6 }}><Globe size={16} /> Timezone</h2>
      <div className="field">
        <label htmlFor="tz-select">Your timezone</label>
        <select id="tz-select" className="input font-mono" value={timezone} onChange={(e) => onChange(e.target.value)}>
          {(zones.includes(timezone) ? zones : [timezone, ...zones]).map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{preview ? `Local time there now: ${preview}` : 'This timezone name is not recognised.'}</div>
      {timezone !== device && <button type="button" className="btn btn-sm" onClick={() => onChange(device)}>Use my device timezone ({device})</button>}
    </div>
  );
};
