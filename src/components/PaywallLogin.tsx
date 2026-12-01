import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { AuthRecord, PayPalConfig, ThemeMode } from '../types';
import {
  DEFAULT_OWNER_AUTH,
  generatePayPalLicenseKey,
  hashPassword,
  loadAuthAccounts,
  saveAuthAccount,
  validateLicenseKey,
  verifyPassword,
} from '../lib/crypto';

interface PaywallLoginProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  paypalConfig: PayPalConfig;
  onAuthenticated: (account: AuthRecord, rawPassword: string, isNewUser: boolean) => void;
}

export const PaywallLogin: React.FC<PaywallLoginProps> = ({
  theme,
  onToggleTheme,
  paypalConfig,
  onAuthenticated,
}) => {
  const [tab, setTab] = useState<'login' | 'activate'>('login');
  const [email, setEmail] = useState(DEFAULT_OWNER_AUTH.email);
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [plan, setPlan] = useState<'monthly' | 'annual'>('annual');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const accounts = loadAuthAccounts();
      const account = accounts.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!account) {
        setError('No licensed account found for that email. Activate with PayPal first.');
        return;
      }
      const ok = await verifyPassword(password, account);
      if (!ok) {
        setError('Incorrect password. Verification failed against salted PBKDF2-SHA256 hash.');
        return;
      }
      onAuthenticated(account, password, false);
    } finally {
      setBusy(false);
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !displayName.trim()) {
      setError('Enter your name and email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters to derive your AES-256-GCM vault key.');
      return;
    }
    const license = validateLicenseKey(licenseKey);
    if (!license.valid) {
      setError('Invalid license key. Complete PayPal checkout or use the test license generator below.');
      return;
    }
    setBusy(true);
    try {
      const hashed = await hashPassword(password);
      const newRecord: AuthRecord = {
        email: email.trim().toLowerCase(),
        displayName: displayName.trim(),
        tier: license.tier,
        licenseKey: licenseKey.trim().toUpperCase(),
        salt: hashed.salt,
        hash: hashed.hash,
        iterations: hashed.iterations,
        createdAt: new Date().toISOString(),
      };
      saveAuthAccount(newRecord);
      onAuthenticated(newRecord, password, true);
    } finally {
      setBusy(false);
    }
  };

  const paypalCheckoutUrl = `${paypalConfig.paymentLink}/${
    plan === 'annual' ? paypalConfig.annualPriceUsd : paypalConfig.monthlyPriceUsd
  }`;

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-hero">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="pill pill-brass">
                <ShieldCheck size={14} /> Zero-Knowledge AES-256-GCM PWA
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={onToggleTheme}
                aria-label="Toggle light and dark theme"
              >
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>

            <div>
              <h1 style={{ fontSize: '2rem', lineHeight: 1.12, marginBottom: 10 }}>
                Digital Supervisor
              </h1>
              <p style={{ color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.55 }}>
                Your personal horological command center for hard deadlines, daily non-negotiables,
                32 Antigravity MCP tools, Claude/AI supervision, and Saturday review reports —
                encrypted locally on your disk.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
              {[
                'Salted PBKDF2-SHA256 (310,000 rounds) password gate — zero plaintext storage',
                'AES-256-GCM encrypted .dsv disk vault with explicit reload-with-permission',
                '6-Phase Universal Setup Wizard + Role Presets for any user worldwide',
                '32 Antigravity MCP Tools CRUD Hub + Claude (default), ChatGPT, Gemini & Grok',
                'Installable offline PWA for phone, tablet, and desktop',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: '0.86rem' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div className="eyebrow">Global Pro License (PayPal)</div>
              <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: 2 }}>
                ${paypalConfig.monthlyPriceUsd}/mo <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>or</span> ${paypalConfig.annualPriceUsd}/yr
              </div>
            </div>
            <span className="pill pill-emerald">Owner Account Pre-Unlocked</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <div className="tab-strip" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => {
                setTab('login');
                setError(null);
              }}
            >
              Licensed Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'activate'}
              className={`tab-btn ${tab === 'activate' ? 'active' : ''}`}
              onClick={() => {
                setTab('activate');
                setError(null);
                setEmail('');
                setPassword('');
              }}
            >
              PayPal Unlock &amp; Setup
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>Unlock Encrypted Vault</h2>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Your password is verified against a salted PBKDF2-SHA256 hash and used locally to
                  decrypt your vault.
                </p>
              </div>

              <div className="field">
                <label htmlFor="login-email">Account Email</label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <label htmlFor="login-password">Vault Password</label>
                <input
                  id="login-password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: 'var(--accent-crimson-soft)',
                    border: '1px solid var(--accent-crimson)',
                    color: 'var(--accent-crimson)',
                    fontSize: '0.82rem',
                  }}
                >
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={busy} style={{ padding: '11px 16px' }}>
                <Lock size={16} />
                {busy ? 'Deriving Key (310k PBKDF2 rounds)...' : 'Unlock Digital Supervisor'}
              </button>

              <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                Owner email pre-registered: <code className="font-mono">{DEFAULT_OWNER_AUTH.email}</code>.
                After login, you will be asked permission before reloading encrypted disk/vault data.
              </p>
            </form>
          ) : (
            <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Worldwide Pro Access via PayPal</h2>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  1. Complete PayPal checkout to receive your license key. 2. Activate below to launch
                  your 6-Phase Personal Supervisor Setup.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className={`btn ${plan === 'monthly' ? 'btn-primary' : ''}`}
                  onClick={() => setPlan('monthly')}
                >
                  Monthly — ${paypalConfig.monthlyPriceUsd}
                </button>
                <button
                  type="button"
                  className={`btn ${plan === 'annual' ? 'btn-primary' : ''}`}
                  onClick={() => setPlan('annual')}
                >
                  Annual — ${paypalConfig.annualPriceUsd} (Best)
                </button>
              </div>

              <a
                href={paypalCheckoutUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-cobalt"
                style={{ textDecoration: 'none', padding: '10px 14px' }}
              >
                <CreditCard size={16} />
                Pay with PayPal ({plan === 'annual' ? `$${paypalConfig.annualPriceUsd}/yr` : `$${paypalConfig.monthlyPriceUsd}/mo`})
              </a>

              <div className="field">
                <label htmlFor="reg-name">Your Full Name</label>
                <input
                  id="reg-name"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="reg-email">Your Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="reg-password">Create Vault Password (min 8 chars)</label>
                <input
                  id="reg-password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Stored only as salted PBKDF2-SHA256 hash"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="reg-license">PayPal License Key</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="reg-license"
                    className="input font-mono"
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    placeholder="DS-PRO-XXXX-XXXX"
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    title="Generate a valid Pro license key for local evaluation"
                    onClick={() => setLicenseKey(generatePayPalLicenseKey('pro'))}
                  >
                    <Sparkles size={14} /> Demo Key
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  style={{
                    padding: '9px 11px',
                    borderRadius: 9,
                    background: 'var(--accent-crimson-soft)',
                    border: '1px solid var(--accent-crimson)',
                    color: 'var(--accent-crimson)',
                    fontSize: '0.8rem',
                  }}
                >
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={busy}>
                <KeyRound size={16} />
                {busy ? 'Hashing & Provisioning Vault...' : 'Activate & Launch 6-Phase Setup'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
