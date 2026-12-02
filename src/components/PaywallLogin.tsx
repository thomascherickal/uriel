import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { AuthRecord, PayPalConfig, ThemeMode } from '../types';
import { DEFAULT_OWNER_AUTH, getTrialStatus, loadAuthAccounts, verifyPassword } from '../lib/crypto';
import { PaywallHero } from './auth/PaywallHero';
import { PaywallActivateForm } from './auth/PaywallActivateForm';

interface PaywallLoginProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  paypalConfig: PayPalConfig;
  onAuthenticated: (account: AuthRecord, rawPassword: string, isNewUser: boolean) => void;
}

export const PaywallLogin: React.FC<PaywallLoginProps> = ({
  theme, onToggleTheme, paypalConfig, onAuthenticated,
}) => {
  const [tab, setTab] = useState<'login' | 'activate'>('login');
  const [email, setEmail] = useState(DEFAULT_OWNER_AUTH.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const account = loadAuthAccounts().find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
      if (!account) { setError('No licensed account found for that email. Activate with PayPal first.'); return; }
      if (!(await verifyPassword(password, account))) { setError('Incorrect password.'); return; }
      if (getTrialStatus(account).expired) {
        setError('Your 30-day Trial Window has expired (Day 31). Access denied until PayPal license activation.');
        return;
      }
      onAuthenticated(account, password, false);
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <PaywallHero theme={theme} paypalConfig={paypalConfig} onToggleTheme={onToggleTheme} />
        <div className="auth-form-pane">
          <div className="tab-strip" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'login'} className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(null); }}>Licensed Sign In</button>
            <button type="button" role="tab" aria-selected={tab === 'activate'} className={`tab-btn ${tab === 'activate' ? 'active' : ''}`} onClick={() => { setTab('activate'); setError(null); }}>PayPal Unlock &amp; Setup</button>
          </div>
          {tab === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ fontSize: '1.25rem' }}>Unlock Encrypted Vault</h2>
              <div className="field">
                <label htmlFor="login-email">Account Email</label>
                <input id="login-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div className="field">
                <label htmlFor="login-password">Vault Password</label>
                <input id="login-password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" />
              </div>
              {error && <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>{error}</div>}
              <button type="submit" className="btn btn-primary" disabled={busy} style={{ padding: '11px 16px' }}>
                <Lock size={16} /> {busy ? 'Deriving Key (310k PBKDF2)...' : 'Unlock Uriel'}
              </button>
              {import.meta.env.MODE === 'development' && (
                <button type="button" className="btn" onClick={() => onAuthenticated(DEFAULT_OWNER_AUTH, 'dev-creator-session', false)}>
                  Creator Full Access (npm run dev)
                </button>
              )}
              <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                Owner: <code className="font-mono">{DEFAULT_OWNER_AUTH.email}</code>. Explicit vault reload permission is requested after login.
              </p>
            </form>
          ) : (
            <PaywallActivateForm paypalConfig={paypalConfig} onAuthenticated={onAuthenticated} />
          )}
        </div>
      </div>
    </div>
  );
};
