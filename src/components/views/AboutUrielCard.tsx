import React from 'react';
import { HeartHandshake } from 'lucide-react';

const POINTS = [
  'Every feature is free. There are no trials, licence keys or payments.',
  'No sign-in or password. Your vault stays on your device and out of Git.',
  'No telemetry. Uriel talks to an AI provider or MCP tool only after you connect it.',
  'Licensed under MIT: use, change and share it freely, and contributions are welcome.',
];

export const AboutUrielCard: React.FC = () => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
      <HeartHandshake size={18} style={{ color: 'var(--accent-emerald)' }} /> Free &amp; Open Source
    </h2>
    <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
      {POINTS.map((p) => <li key={p}>{p}</li>)}
    </ul>
    <span className="pill pill-emerald font-mono" style={{ alignSelf: 'flex-start' }}>MIT Licence</span>
  </div>
);
