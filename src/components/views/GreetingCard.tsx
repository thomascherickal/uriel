import React from 'react';
import type { UserProfile } from '../../types';
import { greetingFor } from '../../services/firstName';

/** Friendly first-name greeting at the top of the dashboard. */
export const GreetingCard: React.FC<{ profile: UserProfile; now?: Date }> = ({ profile, now }) => (
  <div className="card" aria-label="Greeting">
    <h2 style={{ fontSize: '1.3rem' }}>{greetingFor(profile, now)}</h2>
    <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>Here is what matters today. Ask the AI assistant anything, or press Cmd+K to find a screen.</div>
  </div>
);
