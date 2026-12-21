import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { AuthRecord, ThemeMode } from '../types';
import { loadAuthAccounts, verifyPassword } from '../lib/crypto';
import { AuthHero } from './auth/AuthHero';
import { CreateProfileForm } from './auth/CreateProfileForm';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (account: AuthRecord, rawPassword: string, isNewUser: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ theme, onToggleTheme, onAuthenticated }) => {
  const [accounts] = useState(loadAuthAccounts);
  const [tab, setTab] = useState<'login' | 'create'>(accounts.length ? 'login' : 'create');
  const [email, setEmail] = useState(accounts[0]?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const account = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
      if (!account) { setError('No local profile found for that email. Create one first.'); return; }
      if (!(await verifyPassword(password, account))) { setError('Incorrect password.'); return; }
      onAuthenticated(account, password, false);
    } finally { setBusy(false); }
  };

  const switchTab = (next: 'login' | 'create') => { setTab(next); setError(null); };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <AuthHero theme={theme} onToggleTheme={onToggleTheme} />
        <div className="auth-form-pane">
          <div className="tab-strip" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'login'} className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => switchTab('login')}>Sign In</button>
            <button type="button" role="tab" aria-selected={tab === 'create'} className={`tab-btn ${tab === 'create' ? 'active' : ''}`} onClick={() => switchTab('create')}>Create Profile</button>
          </div>
          {tab === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ fontSize: '1.25rem' }}>Unlock Encrypted Vault</h2>
              <div className="field">
                <label htmlFor="login-email">Profile Email</label>
                <input id="login-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" list="local-profiles" />
                <datalist id="local-profiles">{accounts.map((a) => <option key={a.email} value={a.email}>{a.displayName}</option>)}</datalist>
              </div>
              <div className="field">
                <label htmlFor="login-password">Vault Password</label>
                <input id="login-password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" />
              </div>
              {error && <div role="alert" style={{ padding: 10, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>{error}</div>}
              <button type="submit" className="btn btn-primary" disabled={busy} style={{ padding: '11px 16px' }}>
                <Lock size={16} /> {busy ? 'Deriving Key (310k PBKDF2)...' : 'Unlock Uriel'}
              </button>
              <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                Profiles live only in this browser. Explicit vault reload permission is requested after sign-in.
              </p>
            </form>
          ) : (
            <CreateProfileForm onAuthenticated={onAuthenticated} />
          )}
        </div>
      </div>
    </div>
  );
};
