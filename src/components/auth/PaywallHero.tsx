import React from 'react';
import { CheckCircle2, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { PayPalConfig, ThemeMode } from '../../types';
import { BrandCompassIcon } from '../common/BrandCompassIcon';

interface PaywallHeroProps {
  theme: ThemeMode;
  paypalConfig: PayPalConfig;
  onToggleTheme: () => void;
}

const FEATURES = [
  'Salted PBKDF2-SHA256 (310,000 rounds) password gate — zero plaintext storage',
  'AES-256-GCM encrypted store/vault.dsv with explicit reload-with-permission',
  '6-Phase Universal Setup Wizard + 30 Multi-Select Role Presets',
  '32 Antigravity MCP Tools CRUD Hub + Claude & Gemini Dual Defaults',
  'Focus Cockpit, Slippage Radar, Cmd+K Quick Capture & Private Gist Sync',
];

export const PaywallHero: React.FC<PaywallHeroProps> = ({ theme, paypalConfig, onToggleTheme }) => (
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
            Your personal horological command center for hard deadlines, daily non-negotiables, 32 MCP tools, AI supervision, and Saturday reports.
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
    <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <div>
        <div className="eyebrow">Local Core Free Forever · Cloud Sync (30-Day Trial)</div>
        <div className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 2 }}>
          ${paypalConfig.monthlyPriceUsd}/mo · ${paypalConfig.annualPriceUsd}/yr · ${paypalConfig.lifetimePriceUsd ?? 250} lifetime
        </div>
      </div>
      <span className="pill pill-emerald">Owner Pre-Unlocked</span>
    </div>
  </div>
);
