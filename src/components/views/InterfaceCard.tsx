import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { UiMode, UserProfile } from '../../types';

interface InterfaceCardProps { profile: UserProfile; onChange: (patch: Partial<UserProfile>) => void }

/** Settings card: Basic or Advanced screens, and the on/off switch for helper tooltips. */
export const InterfaceCard: React.FC<InterfaceCardProps> = ({ profile, onChange }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 6 }}><SlidersHorizontal size={16} /> Interface</h2>
    <div className="field">
      <label htmlFor="ui-mode">Screen detail</label>
      <select id="ui-mode" className="select" value={profile.uiMode ?? 'basic'} onChange={(e) => onChange({ uiMode: e.target.value as UiMode })}>
        <option value="basic">Basic: everything you need, expert options folded away</option>
        <option value="advanced">Advanced: show every option</option>
      </select>
    </div>
    <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: '0.86rem' }}>
      <input type="checkbox" checked={profile.showTooltips !== false} onChange={(e) => onChange({ showTooltips: e.target.checked })} />
      Show helper tooltips when I hover or focus a control
    </label>
  </div>
);
