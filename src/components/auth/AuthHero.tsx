import React from 'react';
import { CheckCircle2, HeartHandshake, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { ThemeMode } from '../../types';
import { BrandCompassIcon } from '../common/BrandCompassIcon';

interface AuthHeroProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const FEATURES = [
  'Your password never leaves this device: salted PBKDF2-SHA256 (310,000 rounds)',
  'AES-256-GCM encrypted vault, reloaded only with your explicit permission',
  '6-phase setup wizard with 250 multi-select role presets',
  '108 MCP connectors and 16 opt-in AI providers, including local models',
  'Focus cockpit, slippage radar, Cmd+K capture, streaks and private Gist sync',
];

export const AuthHero: React.FC<AuthHeroProps> = ({ theme, onToggleTheme }) => (
  <div className="auth-hero">
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="pill pill-brass"><ShieldCheck size={14} /> Zero-Knowledge AES-256-GCM PWA</span>
        <button type="button" className="btn btn-sm" onClick={onToggleTheme} aria-label="Toggle light and dark theme">
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />} {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <BrandCompassIcon theme={theme} size={56} />
        <div>
          <h1 style={{ fontSize: '1.85rem', lineHeight: 1.12, marginBottom: 6 }}>Uriel — My Digital Assistant</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.5, fontSize: '0.9rem' }}>
            Your personal command center for hard deadlines, daily non-negotiables, MCP tools, AI supervision and Saturday reviews.
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {FEATURES.map((item) => (
          <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.84rem' }}>
            <CheckCircle2 size={15} style={{ color: 'var(--accent-emerald)', flexShrink: 0, marginTop: 2 }} />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
    <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)', display: 'flex', alignItems: 'center', gap: 12 }}>
      <HeartHandshake size={22} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
      <div>
        <div className="eyebrow">Free and open source · MIT licence</div>
        <div style={{ fontSize: '0.86rem', marginTop: 2 }}>Every feature is free, with no accounts on our servers, no trials and no payments.</div>
      </div>
    </div>
  </div>
);
